const { withProjectBuildGradle } = require("expo/config-plugins");

module.exports = function withFirebaseBom(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== "groovy") return cfg;
    if (!cfg.modResults.contents.includes("RNFB_BOM_OVERRIDE")) {
      cfg.modResults.contents += `
// RNFB_BOM_OVERRIDE
ext {
  set('react-native', [
    versions: [
      firebase: [
        bom: "34.17.0"
      ]
    ]
  ])
}
`;
    }
    return cfg;
  });
};