import React from 'react';

export const __mockWebView = {
  injectJavaScript: jest.fn(),
  reload: jest.fn(),
};

export const WebView = React.forwardRef((props: Record<string, unknown>, ref) => {
  React.useImperativeHandle(ref, () => __mockWebView);
  return React.createElement('WebView', props);
});

export default WebView;
