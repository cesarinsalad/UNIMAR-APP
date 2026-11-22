import React from 'react';

export const __mockCamera = {
  jumpTo: jest.fn(),
  easeTo: jest.fn(),
  flyTo: jest.fn(),
  fitBounds: jest.fn(),
  zoomTo: jest.fn(),
  setStop: jest.fn(() => Promise.resolve()),
};

export const Map = React.forwardRef((props: Record<string, unknown>, _ref) =>
  React.createElement('Map', props, props.children as React.ReactNode),
);

export const Camera = React.forwardRef((props: Record<string, unknown>, ref) => {
  React.useImperativeHandle(ref, () => __mockCamera);
  return React.createElement('Camera', props, props.children as React.ReactNode);
});

export const GeoJSONSource = React.forwardRef((props: Record<string, unknown>, _ref) =>
  React.createElement('GeoJSONSource', props, props.children as React.ReactNode),
);

export const Layer = (props: Record<string, unknown>) =>
  React.createElement('Layer', props);

export const Marker = (props: Record<string, unknown>) =>
  React.createElement('Marker', props, props.children as React.ReactNode);

export const ViewAnnotation = (props: Record<string, unknown>) =>
  React.createElement('ViewAnnotation', props, props.children as React.ReactNode);

const MapLibreRN = {
  Map,
  Camera,
  GeoJSONSource,
  Layer,
  Marker,
  ViewAnnotation,
  __mockCamera,
};

export default MapLibreRN;
