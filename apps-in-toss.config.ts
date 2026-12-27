import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'money-calculator',
  webBundleDir: 'dist-ait',
  permissions: [],
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
    withTitle: true,
    transparentBackground: false,
    theme: 'light'
  },
  webView: {
    allowsInlineMediaPlayback: false,
    bounces: false,
    pullToRefreshEnabled: false,
    overScrollMode: 'never',
    mediaPlaybackRequiresUserAction: true,
    allowsBackForwardNavigationGestures: true
  }
});
