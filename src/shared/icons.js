// Icon classes differ between layouts: v1 uses the legacy icon set, v2 the new one.
export const LAYOUT_V1 = 'v1';
export const LAYOUT_V2 = 'v2';

const ICON_MAP = {
    edit: { [LAYOUT_V1]: 'ico-v1 ico-v1-pencil', [LAYOUT_V2]: 'ico ico-edit' },
    shared: { [LAYOUT_V1]: 'ico-v1 ico-v1-link', [LAYOUT_V2]: 'ico ico-link' },
    note: { [LAYOUT_V1]: 'ico-v1 ico-v1-comment', [LAYOUT_V2]: 'ico ico-note' },
    user: { [LAYOUT_V1]: 'ico-v1 ico-v1-user', [LAYOUT_V2]: 'ico ico-user' },
    toggle: { [LAYOUT_V1]: 'ico-v1 ico-v1-off' },
};

export function iconClass(name, layout) {
    return ICON_MAP[name] && ICON_MAP[name][layout] ? ICON_MAP[name][layout] : '';
}
