"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WORK_CONTEXT_THEME_CONFIG_FORM_CONFIG = exports.normalizeBackgroundImageBlur = exports.hasAllBackgroundImages = exports.hasAnyBackgroundImage = exports.HUES = exports.WORK_CONTEXT_DEFAULT_COMMON = exports.WORK_CONTEXT_DEFAULT_THEME = exports.MAX_BACKGROUND_IMAGE_BLUR = exports.DEFAULT_BACKGROUND_IMAGE_BLUR = exports.DEFAULT_TODAY_TAG_COLOR = exports.DEFAULT_TAG_COLOR = exports.DEFAULT_PROJECT_COLOR = exports.WORKLOG_EXPORT_DEFAULTS = void 0;
const worklog_model_1 = require("../worklog/worklog.model");
const t_const_1 = require("../../t.const");
exports.WORKLOG_EXPORT_DEFAULTS = {
    cols: ['DATE', 'START', 'END', 'TIME_CLOCK', 'TITLES_INCLUDING_SUB'],
    roundWorkTimeTo: null,
    roundStartTimeTo: null,
    roundEndTimeTo: null,
    separateTasksBy: ' | ',
    groupBy: worklog_model_1.WorklogGrouping.DATE,
};
exports.DEFAULT_PROJECT_COLOR = '#29a1aa';
exports.DEFAULT_TAG_COLOR = '#a05db1';
exports.DEFAULT_TODAY_TAG_COLOR = '#6495ED';
exports.DEFAULT_BACKGROUND_IMAGE_BLUR = 0;
exports.MAX_BACKGROUND_IMAGE_BLUR = 20;
exports.WORK_CONTEXT_DEFAULT_THEME = {
    isAutoContrast: true,
    isDisableBackgroundTint: false,
    primary: exports.DEFAULT_TAG_COLOR,
    huePrimary: '500',
    accent: '#ff4081',
    // accent: 'rgb(180,14,225)',
    hueAccent: '500',
    warn: '#e11826',
    hueWarn: '500',
    backgroundImageDark: null,
    backgroundImageLight: null,
    backgroundOverlayOpacity: 20,
    backgroundImageBlur: exports.DEFAULT_BACKGROUND_IMAGE_BLUR,
};
exports.WORK_CONTEXT_DEFAULT_COMMON = {
    advancedCfg: {
        worklogExportSettings: exports.WORKLOG_EXPORT_DEFAULTS,
    },
    theme: exports.WORK_CONTEXT_DEFAULT_THEME,
    // breakTime: {},
    // breakNr: {},
    taskIds: [],
    icon: null,
    id: '',
    title: '',
};
exports.HUES = [
    { value: '50', label: '50' },
    { value: '100', label: '100' },
    { value: '200', label: '200' },
    { value: '300', label: '300' },
    { value: '400', label: '400' },
    { value: '500', label: '500' },
    { value: '600', label: '600' },
    { value: '700', label: '700' },
    { value: '800', label: '800' },
    { value: '900', label: '900' },
];
const _isBackgroundImageSet = (value) => typeof value === 'string' && value.trim().length > 0;
const hasAnyBackgroundImage = (model) => typeof model === 'object' &&
    model !== null &&
    (_isBackgroundImageSet(model.backgroundImageDark) ||
        _isBackgroundImageSet(model.backgroundImageLight));
exports.hasAnyBackgroundImage = hasAnyBackgroundImage;
const hasAllBackgroundImages = (model) => typeof model === 'object' &&
    model !== null &&
    _isBackgroundImageSet(model.backgroundImageDark) &&
    _isBackgroundImageSet(model.backgroundImageLight);
exports.hasAllBackgroundImages = hasAllBackgroundImages;
const normalizeBackgroundImageBlur = (value) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return exports.DEFAULT_BACKGROUND_IMAGE_BLUR;
    }
    return Math.min(exports.MAX_BACKGROUND_IMAGE_BLUR, Math.max(exports.DEFAULT_BACKGROUND_IMAGE_BLUR, value));
};
exports.normalizeBackgroundImageBlur = normalizeBackgroundImageBlur;
exports.WORK_CONTEXT_THEME_CONFIG_FORM_CONFIG = {
    title: t_const_1.T.F.PROJECT.FORM_THEME.TITLE,
    key: 'basic',
    help: t_const_1.T.F.PROJECT.FORM_THEME.HELP,
    items: [
        {
            key: 'primary',
            type: 'color',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_COLOR_PRIMARY,
            },
        },
        {
            key: 'accent',
            type: 'color',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_COLOR_ACCENT,
            },
        },
        {
            key: 'warn',
            type: 'color',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_COLOR_WARN,
            },
        },
        {
            key: 'isAutoContrast',
            type: 'checkbox',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_IS_AUTO_CONTRAST,
            },
        },
        {
            key: 'huePrimary',
            type: 'select',
            hideExpression: 'model.isAutoContrast',
            templateOptions: {
                required: true,
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_PRIMARY,
                options: exports.HUES,
                valueProp: 'value',
                labelProp: 'label',
                placeholder: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_PRIMARY,
            },
        },
        {
            key: 'hueAccent',
            type: 'select',
            hideExpression: 'model.isAutoContrast',
            templateOptions: {
                required: true,
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_ACCENT,
                options: exports.HUES,
                valueProp: 'value',
                labelProp: 'label',
                placeholder: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_ACCENT,
            },
        },
        {
            key: 'hueWarn',
            type: 'select',
            hideExpression: 'model.isAutoContrast',
            templateOptions: {
                required: true,
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_WARN,
                options: exports.HUES,
                valueProp: 'value',
                labelProp: 'label',
                placeholder: t_const_1.T.F.PROJECT.FORM_THEME.L_HUE_WARN,
            },
        },
        {
            key: 'isDisableBackgroundTint',
            type: 'checkbox',
            expressions: {
                hide: (fCfg) => (0, exports.hasAllBackgroundImages)(fCfg.model),
            },
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_IS_DISABLE_BACKGROUND_TINT,
            },
        },
        {
            key: 'backgroundImageDark',
            type: 'image-input',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_BACKGROUND_IMAGE_DARK,
                description: '* https://some/cool.jpg, file:///home/user/bg.png',
            },
        },
        {
            key: 'backgroundImageLight',
            type: 'image-input',
            templateOptions: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_BACKGROUND_IMAGE_LIGHT,
                description: '* https://some/cool.jpg, file:///home/user/bg.png',
            },
        },
        {
            key: 'backgroundOverlayOpacity',
            type: 'slider',
            props: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_BACKGROUND_OVERLAY_OPACITY,
                description: t_const_1.T.F.PROJECT.FORM_THEME.D_BACKGROUND_OVERLAY_OPACITY,
                type: 'number',
                min: 0,
                max: 99,
                required: false,
                displayWith: (value) => `${value}%`,
            },
            expressions: {
                hide: (field) => {
                    return !(0, exports.hasAnyBackgroundImage)(field.model);
                },
            },
        },
        {
            key: 'backgroundImageBlur',
            type: 'slider',
            props: {
                label: t_const_1.T.F.PROJECT.FORM_THEME.L_BACKGROUND_IMAGE_BLUR,
                description: t_const_1.T.F.PROJECT.FORM_THEME.D_BACKGROUND_IMAGE_BLUR,
                type: 'number',
                min: 0,
                max: exports.MAX_BACKGROUND_IMAGE_BLUR,
                required: false,
                displayWith: (value) => `${value}px`,
            },
            expressions: {
                hide: (field) => {
                    return !(0, exports.hasAnyBackgroundImage)(field.model);
                },
            },
        },
    ],
};
//# sourceMappingURL=work-context.const.js.map