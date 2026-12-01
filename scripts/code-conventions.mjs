import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';

const ignoredDirectories = new Set([
    '.git',
    '.qa',
    '.tmp',
    '.agents',
    '.codex-staging',
    'node_modules',
    'dist',
    'build',
    'storybook-static',
    'coverage',
    'test-results',
    'playwright-report',
    'tmp',
]);

/**
 * Find authored JavaScript, TypeScript and Vue files, excluding the completed support modules.
 * @param directory
 * @param root
 * @returns
 */
export function codeFiles(directory, root = directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const filename = path.join(directory, entry.name);
        const relative = path.relative(root, filename).replaceAll('\\', '/');
        if (entry.isDirectory()) {
            return ignoredDirectories.has(entry.name) || relative === 'src/support'
                ? []
                : codeFiles(filename, root);
        }
        return /\.(?:[cm]?[jt]s|vue)$/.test(entry.name) && !/\.d\.[cm]?ts$/.test(entry.name)
            ? [filename]
            : [];
    });
}

/**
 * Extract script blocks while retaining their offsets in Vue single-file components.
 * @param source
 * @param filename
 * @returns
 */
export function scriptBlocks(source, filename) {
    if (!filename.endsWith('.vue')) {
        return [{ source, offset: 0 }];
    }
    const { descriptor } = parse(source, { filename });
    return [descriptor.script, descriptor.scriptSetup].filter(Boolean).map((script) => ({
        source: script.content,
        offset: script.loc.start.offset,
    }));
}

/**
 * Locate named functions, methods and signatures, leaving inline callbacks with their owner.
 * @param source
 * @param filename
 * @returns
 */
export function namedFunctions(source, filename) {
    const ast = ts.createSourceFile(
        filename,
        source,
        ts.ScriptTarget.Latest,
        true,
        /\.[cm]?js$/.test(filename) ? ts.ScriptKind.JS : ts.ScriptKind.TS,
    );
    const functions = [];

    /**
     * Inspect declarations, component methods and assigned functions recursively.
     * @param node
     */
    function visit(node) {
        let anchor = node;
        let name;
        if (ts.isFunctionDeclaration(node)) {
            name = node.name?.text ?? 'defaultExport';
        } else if (ts.isMethodSignature(node)) {
            name = node.name.getText(ast);
        } else if (
            ts.isFunctionTypeNode(node) &&
            (ts.isPropertySignature(node.parent) || ts.isTypeAliasDeclaration(node.parent))
        ) {
            anchor = node.parent;
            name = anchor.name.getText(ast);
        } else if (
            (ts.isMethodDeclaration(node) ||
                ts.isGetAccessor(node) ||
                ts.isSetAccessor(node) ||
                ts.isConstructorDeclaration(node)) &&
            node.body
        ) {
            name = node.name?.getText(ast) ?? 'constructor';
        } else if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
            let owner = node;
            while (
                ts.isParenthesizedExpression(owner.parent) ||
                ts.isAsExpression(owner.parent) ||
                ts.isSatisfiesExpression(owner.parent) ||
                ts.isNonNullExpression(owner.parent)
            ) {
                owner = owner.parent;
            }
            if (ts.isVariableDeclaration(owner.parent) && owner.parent.initializer === owner) {
                const declaration = owner.parent;
                anchor =
                    ts.isVariableDeclarationList(declaration.parent) &&
                    declaration.parent.declarations.length === 1 &&
                    ts.isVariableStatement(declaration.parent.parent)
                        ? declaration.parent.parent
                        : declaration;
                name = declaration.name.getText(ast);
            } else if (
                ts.isPropertyAssignment(owner.parent) &&
                owner.parent.initializer === owner
            ) {
                anchor = owner.parent;
                name = anchor.name.getText(ast);
            }
        }
        if (name) {
            functions.push({ node, anchor, name, doc: anchor.jsDoc?.at(-1) });
        }
        ts.forEachChild(node, visit);
    }

    visit(ast);
    return { ast, functions };
}

/**
 * Label positional and destructured parameters without copying their TypeScript types.
 * @param node
 * @param doc
 * @returns
 */
export function parameterNames(node, doc) {
    const documented = doc?.tags?.filter((tag) => tag.tagName.text === 'param') ?? [];
    return node.parameters.map((parameter, index) => {
        if (ts.isIdentifier(parameter.name)) {
            return parameter.name.text;
        }
        return documented[index]?.name?.getText() ?? `param${index}`;
    });
}

/**
 * Inspect returns and direct throws without attributing nested callbacks to their parent.
 * @param node
 * @returns
 */
export function functionEffects(node) {
    let returns = !!node.body && !ts.isBlock(node.body);
    returns ||= !!node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.AsyncKeyword);
    if (!node.body && node.type && node.type.kind !== ts.SyntaxKind.VoidKeyword) {
        returns = true;
    }
    const throws = new Set();

    /**
     * Collect value returns and explicit exception types in this implementation.
     * @param child
     */
    function inspect(child) {
        if (child !== node && ts.isFunctionLike(child)) {
            return;
        }
        if (ts.isReturnStatement(child) && child.expression) {
            returns = true;
        }
        if (ts.isThrowStatement(child)) {
            throws.add(
                ts.isNewExpression(child.expression) ? child.expression.expression.getText() : '',
            );
        }
        ts.forEachChild(child, inspect);
    }

    if (node.body) {
        inspect(node.body);
    }
    return { returns, throws: [...throws] };
}

/**
 * Report incomplete function headers and unbraced conditionals in authored package files.
 * @param root
 * @returns
 */
export function checkCodeConventions(root) {
    const issues = [];
    let count = 0;
    for (const filename of codeFiles(root)) {
        for (const block of scriptBlocks(readFileSync(filename, 'utf8'), filename)) {
            const { ast, functions } = namedFunctions(block.source, filename);
            for (const entry of functions) {
                count++;
                const tags = entry.doc?.tags ?? [];
                const parameters = tags
                    .filter((tag) => tag.tagName.text === 'param')
                    .map((tag) => tag.name?.getText());
                const effects = functionEffects(entry.node);
                const missing = [];
                if (!entry.doc?.comment) {
                    missing.push('description');
                }
                for (const name of parameterNames(entry.node, entry.doc)) {
                    if (!parameters.includes(name)) {
                        missing.push(`@param ${name}`);
                    }
                }
                if (effects.returns && !tags.some((tag) => tag.tagName.text === 'returns')) {
                    missing.push('@returns');
                }
                if (effects.throws.length && !tags.some((tag) => tag.tagName.text === 'throws')) {
                    missing.push('@throws');
                }
                if (missing.length) {
                    const line =
                        ast.getLineAndCharacterOfPosition(entry.anchor.getStart(ast)).line + 1;
                    issues.push(
                        `${path.relative(root, filename)}:${line} ${entry.name}: ${missing.join(', ')}`,
                    );
                }
            }

            /**
             * Check both branches of each conditional for explicit block statements.
             * @param node
             */
            function checkBranches(node) {
                if (
                    ts.isIfStatement(node) &&
                    (!ts.isBlock(node.thenStatement) ||
                        (node.elseStatement &&
                            !ts.isBlock(node.elseStatement) &&
                            !ts.isIfStatement(node.elseStatement)))
                ) {
                    const line = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
                    issues.push(
                        `${path.relative(root, filename)}:${line} conditional requires braces`,
                    );
                }
                ts.forEachChild(node, checkBranches);
            }

            checkBranches(ast);
        }
    }
    return { count, issues };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { count, issues } = checkCodeConventions(fileURLToPath(new URL('..', import.meta.url)));
    if (issues.length) {
        console.error(issues.join('\n'));
        process.exitCode = 1;
    } else {
        console.log(`Verified documentation and conditional blocks for ${count} named functions.`);
    }
}
