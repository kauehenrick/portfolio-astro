#!/usr/bin/env node

import { Buffer } from "node:buffer";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import sharp from "sharp";

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;

function getOptions(args) {
  const options = {};

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (!argument.startsWith("--")) {
      continue;
    }

    options[argument.slice(2)] = args[index + 1];
    index += 1;
  }

  return options;
}

function dataUri(buffer) {
  return `data:image/png;base64,${buffer.toString("base64")}`;
}

async function makeLightLogo(logoPath) {
  const logo = sharp(logoPath).ensureAlpha();
  const metadata = await logo.metadata();

  if (!metadata.width || !metadata.height || !metadata.hasAlpha) {
    return sharp(logoPath).png().toBuffer();
  }

  const alpha = await logo.clone().extractChannel("alpha").toBuffer();

  return sharp({
    create: {
      width: metadata.width,
      height: metadata.height,
      channels: 3,
      background: "#f7f5ff",
    },
  })
    .joinChannel(alpha)
    .png()
    .toBuffer();
}

function renderLogo(logo, hasLogo) {
  if (!hasLogo) {
    return "";
  }

  return `<g transform="translate(96 344)">
    <image href="${logo}" width="270" height="112" preserveAspectRatio="xMidYMid meet" />
  </g>`;
}

function renderWebMockup(reference, width, height, x, y) {
  const chromeHeight = 30;
  const outerWidth = width + 12;
  const outerHeight = height + chromeHeight + 12;

  return `<g transform="translate(${x} ${y}) rotate(-1 ${outerWidth / 2} ${outerHeight / 2})">
    <rect x="0" y="0" width="${outerWidth}" height="${outerHeight}" rx="18" fill="#161421" stroke="#79728f" stroke-opacity="0.7" stroke-width="1.5" filter="url(#shadow)" />
    <rect x="6" y="6" width="${width}" height="${chromeHeight}" rx="12" fill="#211e2c" />
    <circle cx="22" cy="21" r="3.5" fill="#aaa2bc" />
    <circle cx="34" cy="21" r="3.5" fill="#aaa2bc" fill-opacity="0.65" />
    <circle cx="46" cy="21" r="3.5" fill="#aaa2bc" fill-opacity="0.35" />
    <clipPath id="web-screen"><rect x="6" y="${chromeHeight + 6}" width="${width}" height="${height}" rx="9" /></clipPath>
    <image href="${reference}" x="6" y="${chromeHeight + 6}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" clip-path="url(#web-screen)" />
  </g>`;
}

function renderMobileMockup(reference, width, height, x, y) {
  const bezel = 14;
  const outerWidth = width + bezel * 2;
  const outerHeight = height + bezel * 2;

  return `<g transform="translate(${x} ${y}) rotate(2 ${outerWidth / 2} ${outerHeight / 2})">
    <rect x="0" y="0" width="${outerWidth}" height="${outerHeight}" rx="46" fill="#090911" stroke="#9b94ae" stroke-opacity="0.75" stroke-width="2" filter="url(#shadow)" />
    <rect x="${outerWidth / 2 - 40}" y="10" width="80" height="8" rx="4" fill="#24212d" />
    <clipPath id="mobile-screen"><rect x="${bezel}" y="${bezel}" width="${width}" height="${height}" rx="34" /></clipPath>
    <image href="${reference}" x="${bezel}" y="${bezel}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" clip-path="url(#mobile-screen)" />
  </g>`;
}

async function main() {
  const options = getOptions(process.argv.slice(2));
  const type = options.type;
  const referencePath = options.reference;
  const outputPath = options.output;
  const logoPath = options.logo;

  if (!["web", "mobile"].includes(type) || !referencePath || !outputPath) {
    throw new Error(
      "Usage: --type web|mobile --reference <image> --output <file.webp> [--logo <image>]"
    );
  }

  const referenceMetadata = await sharp(referencePath).metadata();
  const referenceWidth = referenceMetadata.width;
  const referenceHeight = referenceMetadata.height;

  if (!referenceWidth || !referenceHeight) {
    throw new Error("The reference image has invalid dimensions.");
  }

  const reference = dataUri(await sharp(referencePath).png().toBuffer());
  const hasLogo = Boolean(logoPath);
  const logo = hasLogo ? dataUri(await makeLightLogo(logoPath)) : "";
  const maxWidth = hasLogo ? 650 : 940;
  const maxHeight = type === "mobile" ? 640 : 510;
  const scale = Math.min(
    maxWidth / referenceWidth,
    maxHeight / referenceHeight
  );
  const mockupWidth = Math.round(referenceWidth * scale);
  const mockupHeight = Math.round(referenceHeight * scale);
  const outerWidth = type === "mobile" ? mockupWidth + 28 : mockupWidth + 12;
  const outerHeight = type === "mobile" ? mockupHeight + 28 : mockupHeight + 42;
  const mockupX = hasLogo ? 470 : Math.round((CANVAS_WIDTH - outerWidth) / 2);
  const mockupY = Math.round((CANVAS_HEIGHT - outerHeight) / 2);
  const mockup =
    type === "mobile"
      ? renderMobileMockup(
          reference,
          mockupWidth,
          mockupHeight,
          mockupX,
          mockupY
        )
      : renderWebMockup(reference, mockupWidth, mockupHeight, mockupX, mockupY);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
    <defs>
      <radialGradient id="glow" cx="72%" cy="50%" r="62%">
        <stop offset="0" stop-color="#51476e" stop-opacity="0.6" />
        <stop offset="0.52" stop-color="#201d30" stop-opacity="0.35" />
        <stop offset="1" stop-color="#101019" stop-opacity="0" />
      </radialGradient>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%">
        <feDropShadow dx="0" dy="28" stdDeviation="22" flood-color="#030208" flood-opacity="0.78" />
      </filter>
    </defs>
    <rect width="1200" height="800" fill="#101019" />
    <rect width="1200" height="800" fill="url(#glow)" />
    <ellipse cx="${mockupX + outerWidth / 2}" cy="${mockupY + outerHeight + 26}" rx="${outerWidth * 0.42}" ry="18" fill="#030208" fill-opacity="0.55" />
    ${renderLogo(logo, hasLogo)}
    ${mockup}
  </svg>`;

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(outputPath);

  console.log(
    `Created ${outputPath} (${CANVAS_WIDTH}x${CANVAS_HEIGHT}, ${type}, ${
      hasLogo ? "with logo" : "without logo"
    }).`
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
