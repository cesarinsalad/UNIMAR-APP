import fs from 'node:fs';
import path from 'node:path';
import {
  IOSConfig,
  withDangerousMod,
  withXcodeProject,
  type ConfigPlugin,
} from 'expo/config-plugins';

const CARPETA_GLIFOS = 'map-glyphs';

/**
 * Copia los glifos SDF offline (`assets/map-glyphs/`) al paquete nativo de
 * Android (`app/src/main/assets/map-glyphs/`) y al bundle de iOS para que
 * MapLibre resuelva `asset://map-glyphs/{fontstack}/{range}.pbf` sin red.
 */
const withMapaGlyphs: ConfigPlugin = (config) => {
  config = withDangerousMod(config, [
    'android',
    (cfg) => {
      const origen = path.join(cfg.modRequest.projectRoot, 'assets', CARPETA_GLIFOS);
      if (fs.existsSync(origen)) {
        const destino = path.join(
          cfg.modRequest.platformProjectRoot,
          'app',
          'src',
          'main',
          'assets',
          CARPETA_GLIFOS,
        );
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.cpSync(origen, destino, { recursive: true, force: true });
      }
      return cfg;
    },
  ]);

  config = withDangerousMod(config, [
    'ios',
    (cfg) => {
      const origen = path.join(cfg.modRequest.projectRoot, 'assets', CARPETA_GLIFOS);
      if (fs.existsSync(origen)) {
        const nombreProyecto = IOSConfig.XcodeUtils.getProjectName(cfg.modRequest.projectRoot);
        const destino = path.join(
          cfg.modRequest.platformProjectRoot,
          nombreProyecto,
          CARPETA_GLIFOS,
        );
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.cpSync(origen, destino, { recursive: true, force: true });
      }
      return cfg;
    },
  ]);

  config = withXcodeProject(config, (cfg) => {
    const nombreProyecto = IOSConfig.XcodeUtils.getProjectName(cfg.modRequest.projectRoot);
    IOSConfig.XcodeUtils.addResourceFileToGroup({
      filepath: `${nombreProyecto}/${CARPETA_GLIFOS}`,
      groupName: nombreProyecto,
      isBuildFile: true,
      project: cfg.modResults,
    });
    return cfg;
  });

  return config;
};

export default withMapaGlyphs;
