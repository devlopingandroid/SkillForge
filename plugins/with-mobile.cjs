const {
  withAndroidManifest,
  withAndroidStyles,
  withDangerousMod,
  withProjectBuildGradle,
} = require("@expo/config-plugins");
const fs = require("node:fs/promises"),
  path = require("node:path");
module.exports = function (config) {
  config = withProjectBuildGradle(config, (c) => {
    const marker = "// SkillForge Windows native path support";
    if (!c.modResults.contents.includes(marker)) {
      const support = `
${marker}
if (System.getProperty("os.name").toLowerCase().contains("windows")) {
  subprojects { nativeProject ->
    nativeProject.afterEvaluate {
      def androidConfig = nativeProject.extensions.findByName("android")
      if (androidConfig != null && androidConfig.hasProperty("externalNativeBuild")) {
        def staging = new File(System.getProperty("java.io.tmpdir"), "sf-cxx/" + Integer.toHexString(rootDir.absolutePath.hashCode()) + "/" + nativeProject.name)
        androidConfig.externalNativeBuild.cmake.buildStagingDirectory = staging
        def cmakeArgs = androidConfig.defaultConfig.externalNativeBuild.cmake.arguments
        cmakeArgs.removeAll { it.startsWith("-DCMAKE_OBJECT_PATH_MAX=") }
        cmakeArgs.add("-DCMAKE_OBJECT_PATH_MAX=240")
      }
    }
  }
}
`;
      c.modResults.contents = c.modResults.contents.replace(
        'apply plugin: "expo-root-project"',
        support + '\napply plugin: "expo-root-project"',
      );
    }
    return c;
  });
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application[0];
    app.$["android:icon"] = "@drawable/skillforge_icon";
    app.$["android:roundIcon"] = "@drawable/skillforge_icon";
    app.$["android:networkSecurityConfig"] = "@xml/skillforge_network";
    // Native document picker uses the system picker and needs no broad storage/overlay permission.
    c.modResults.manifest["uses-permission"] = (
      c.modResults.manifest["uses-permission"] || []
    ).filter(
      (p) =>
        ![
          "android.permission.READ_EXTERNAL_STORAGE",
          "android.permission.WRITE_EXTERNAL_STORAGE",
          "android.permission.SYSTEM_ALERT_WINDOW",
        ].includes(p.$["android:name"]),
    );
    c.modResults.manifest.$["xmlns:tools"] = "http://schemas.android.com/tools";
    for (const permission of [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.SYSTEM_ALERT_WINDOW",
    ]) {
      c.modResults.manifest["uses-permission"].push({
        $: { "android:name": permission, "tools:node": "remove" },
      });
    }
    return c;
  });
  config = withAndroidStyles(config, (c) => {
    const splash = c.modResults.resources.style.find(
      (s) => s.$.name === "Theme.App.SplashScreen",
    );
    if (splash) {
      splash.item = (splash.item || []).filter(
        (i) => i.$.name !== "android:windowBackground",
      );
      splash.item.push({
        $: { name: "android:windowBackground" },
        _: "@drawable/skillforge_splash",
      });
    }
    return c;
  });
  return withDangerousMod(config, [
    "android",
    async (c) => {
      const res = path.join(
        c.modRequest.platformProjectRoot,
        "app/src/main/res",
      );
      for (const folder of ["drawable", "xml"])
        await fs.mkdir(path.join(res, folder), { recursive: true });
      await fs.writeFile(
        path.join(res, "drawable/skillforge_icon.xml"),
        '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#294CC8" android:pathData="M0,0 H108 V108 H0 Z"/><path android:fillColor="#00000000" android:strokeColor="#FFFFFF" android:strokeWidth="10" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M70,32 H49 C31,32 31,54 49,54 H59 C77,54 77,76 59,76 H37"/></vector>',
      );
      await fs.writeFile(
        path.join(res, "drawable/skillforge_splash.xml"),
        '<layer-list xmlns:android="http://schemas.android.com/apk/res/android"><item android:drawable="@android:color/white"/><item android:width="96dp" android:height="96dp" android:gravity="center" android:drawable="@drawable/skillforge_icon"/></layer-list>',
      );
      await fs.writeFile(
        path.join(res, "xml/skillforge_network.xml"),
        '<network-security-config><base-config cleartextTrafficPermitted="false"/><domain-config cleartextTrafficPermitted="true"><domain includeSubdomains="false">localhost</domain><domain includeSubdomains="false">127.0.0.1</domain><domain includeSubdomains="false">10.0.2.2</domain></domain-config></network-security-config>',
      );
      return c;
    },
  ]);
};
