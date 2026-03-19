import { EditorSettingService } from '@affine/core/modules/editor-setting';
import { FeatureFlagService } from '@affine/core/modules/feature-flag';
import { ThemeEditorService } from '@affine/core/modules/theme-editor';
import { useLiveData, useServices } from '@toeverything/infra';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';

let _provided = false;

const BRAND_ACCENT_VARS: Record<string, string> = {
  '--affine-brand-color': '#14b8a6',
  '--affine-primary-color': '#14b8a6',
  '--affine-primary-color-04': 'rgb(20 184 166 / 0.08)',
  '--affine-blue': '#14b8a6',
  '--affine-blue-100': '#ccfbf1',
  '--affine-blue-300': '#5eead4',
  '--affine-blue-400': '#2dd4bf',
  '--affine-blue-500': '#14b8a6',
  '--affine-blue-600': '#14b8a6',
  '--affine-blue-700': '#0f766e',
  '--affine-active-shadow': '0 0 0 2px rgb(20 184 166 / 0.3)',
  '--affine-large-button-effect': '0 12px 21px 4px rgb(20 184 166 / 0.15)',
  '--affine-v2-button-primary': '#14b8a6',
  '--affine-v2-button-checkBox': '#14b8a6',
  '--affine-v2-button-actionActive': '#14b8a614',
  '--affine-v2-button-templateLabelBackground': '#14b8a60a',
  '--affine-v2-block-list-header': '#0f766e',
  '--affine-v2-block-footnote-numberBgHover': '#14b8a6',
  '--affine-v2-block-comment-highlightActive': '#14b8a64d',
  '--affine-v2-block-comment-highlightDefault': '#14b8a614',
  '--affine-v2-block-comment-highlightUnderline': '#14b8a6b2',
};

const applyBrandAccent = () => {
  Object.entries(BRAND_ACCENT_VARS).forEach(([key, value]) => {
    document.documentElement.style.setProperty(key, value);
  });
};

export const CustomThemeModifier = () => {
  const { themeEditorService, featureFlagService, editorSettingService } =
    useServices({
      ThemeEditorService,
      FeatureFlagService,
      EditorSettingService,
    });
  const enableThemeEditor = useLiveData(
    featureFlagService.flags.enable_theme_editor.$
  );
  const settings = useLiveData(editorSettingService.editorSetting.settings$);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!enableThemeEditor) return;
    if (_provided) return;

    _provided = true;

    const sub = themeEditorService.customTheme$.subscribe(themeObj => {
      if (!themeObj) return;

      const mode = resolvedTheme === 'dark' ? 'dark' : 'light';
      const valueMap = themeObj[mode];

      // remove previous style
      // TOOD(@CatsJuice): find better way to remove previous style
      document.documentElement.style.cssText = '';
      // recover color scheme set by next-themes
      document.documentElement.style.colorScheme = mode;

      Object.entries(valueMap).forEach(([key, value]) => {
        value && document.documentElement.style.setProperty(key, value);
      });
      applyBrandAccent();
    });

    return () => {
      _provided = false;
      sub.unsubscribe();
    };
  }, [resolvedTheme, enableThemeEditor, themeEditorService]);

  // Apply font size CSS variable when settings change
  useEffect(() => {
    if (settings.fontSize) {
      document.documentElement.style.setProperty(
        '--affine-font-base',
        `${settings.fontSize}px`
      );
    }
  }, [settings.fontSize]);

  useEffect(() => {
    applyBrandAccent();
  }, []);

  return null;
};
