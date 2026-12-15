import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildContentSecurityPolicy } from "../src/auth/security-headers";

describe("External Media Host (media.artwork-adv.com) & FTPS Integration", () => {
  it("1. permits https://media.artwork-adv.com in CSP img-src, frame-src, media-src, and object-src", () => {
    const csp = buildContentSecurityPolicy({ isProduction: true, appType: "web" });
    assert.match(csp, /img-src[^;]*https:\/\/media\.artwork-adv\.com/);
    assert.match(csp, /frame-src[^;]*https:\/\/media\.artwork-adv\.com/);
    assert.match(csp, /media-src[^;]*https:\/\/media\.artwork-adv\.com/);
    assert.match(csp, /object-src[^;]*https:\/\/media\.artwork-adv\.com/);
  });

  it("2. configures Next.js remotePatterns, PDF proxy allowlist, and Admin FTPS uploader", () => {
    const rootDir = path.resolve(process.cwd(), "../..");
    const webConfig = fs.readFileSync(path.join(rootDir, "apps/artwork-app/next.config.ts"), "utf8");
    const adminConfig = fs.readFileSync(path.join(rootDir, "apps/admin/next.config.ts"), "utf8");
    const pdfProxy = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/app/api/pdf-proxy/route.ts"),
      "utf8"
    );
    const uploadRoute = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/upload/route.ts"),
      "utf8"
    );
    const signRoute = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/upload/sign/route.ts"),
      "utf8"
    );
    const ftpHelper = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/lib/ftpMediaStorage.ts"),
      "utf8"
    );

    assert.ok(webConfig.includes("media.artwork-adv.com"));
    assert.ok(adminConfig.includes("media.artwork-adv.com"));
    assert.ok(pdfProxy.includes("media.artwork-adv.com"));
    assert.ok(uploadRoute.includes("uploadBufferToFtpMedia"));
    assert.ok(signRoute.includes("isFtpMediaStorageEnabled"));
    assert.ok(ftpHelper.includes("MEDIA_FTP_HOST"));
    assert.ok(ftpHelper.includes("MEDIA_PUBLIC_BASE_URL"));
  });
});
