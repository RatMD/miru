import { Title, Markdown, Primary, Controls, Stories, useOf } from '@storybook/addon-docs/blocks';
import { createElement, Fragment } from 'react';
import { componentSummary } from '../../docs/shared/component-documentation';
import miruMark from '../miru-mark.svg';
import documentationLinks from './documentation-links.json';

/**
 * Keep the title plain and place the documentation badge beside it.
 * @returns
 */
function DocumentationTitle() {
    const { preparedMeta } = useOf('meta', ['meta']);
    const href = (documentationLinks as Record<string, string>)[preparedMeta.title];
    return createElement(
        'div',
        { className: 'miru-doc-heading' },
        createElement(Title),
        href &&
            createElement(
                'a',
                {
                    href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'miru-doc-badge',
                    title: 'View on miru.at',
                    'aria-label': 'View documentation on miru.at',
                },
                createElement('img', {
                    src: miruMark,
                    alt: '',
                    width: 16,
                    height: 16,
                    className: 'miru-doc-badge-mark',
                }),
                'Documentation ↗',
            ),
    );
}

/**
 * Keep Storybook focused on a short introduction; full guides live in VitePress.
 * @returns
 */
function ComponentIntro() {
    const { preparedMeta } = useOf('meta', ['meta']);
    const description =
        preparedMeta.parameters.docs?.description?.component ??
        componentSummary(preparedMeta.title.split('/').at(-1) ?? 'Component');
    const intro = typeof description === 'string' ? description.split(/\n\s*\n/)[0] : '';
    return intro ? createElement(Markdown, null, intro) : null;
}

/**
 * Render the shared component documentation page.
 * @param param0
 * @returns
 */
export function ComponentDocs({ showControls = true }: { showControls?: boolean }) {
    return createElement(
        Fragment,
        null,
        createElement(DocumentationTitle),
        createElement(ComponentIntro),
        createElement(Primary),
        showControls && createElement('h2', null, 'Playground controls'),
        showControls && createElement(Controls),
        createElement(Stories),
    );
}

/**
 * Examples such as booking scenarios provide their own interactive controls.
 * @returns
 */
export function ComponentExamplesDocs() {
    return createElement(ComponentDocs, { showControls: false });
}
