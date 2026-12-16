import { formatUtcDateTime, safeJsonParse } from '@/utils/formatters';

export const DOCKER_TEMPLATES = {
  basic: `FROM ubuntu:latest
WORKDIR /app
RUN apt-get update && apt-get install -y \\
    python3 \\
    python3-pip
COPY . .
EXPOSE 8080
CMD ["python3", "app.py"]`,
  web: `FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
  ctf: `FROM ubuntu:latest
WORKDIR /challenge
RUN apt-get update && apt-get install -y \\
    gcc \\
    socat \\
    python3
COPY flag.txt /challenge/
COPY challenge /challenge/
RUN chmod +x /challenge/challenge
EXPOSE 9999
CMD ["socat", "TCP-LISTEN:9999,fork,reuseaddr", "EXEC:/challenge/challenge"]`,
};

const ADJECTIVES = [
  'cool', 'mystic', 'cosmic', 'lucky', 'fuzzy', 'frosty', 'stellar', 'electric',
  'brave', 'silent', 'rapid', 'sneaky', 'hyper', 'vivid', 'crimson', 'midnight',
  'neon', 'shadow', 'wild', 'zen',
];

const NOUNS = [
  'otter', 'lynx', 'falcon', 'panther', 'tiger', 'dragon', 'phoenix', 'orca',
  'wolf', 'viper', 'crab', 'eagle', 'panda', 'shark', 'gecko', 'raven',
  'stingray', 'badger', 'owl', 'fox',
];

/** Generate a random human-friendly container name. */
export function generateCoolName() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 1000);
  return `${adj}-${noun}-${num}`;
}

/** Sanitize a user-provided image name into a valid lowercase Docker reference segment. */
export function sanitizeImageName(rawName) {
  let imageName = String(rawName || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!/^[a-z0-9]/.test(imageName)) {
    imageName = `img-${imageName}`;
  }
  if (imageName.endsWith('-')) {
    imageName = imageName.slice(0, -1);
  }
  if (imageName.length < 3) {
    imageName = `image-${Math.floor(Math.random() * 10000)}`;
  }
  return imageName;
}

/** Create File instances for the selected Dockerfile template and any supporting files. */
export function buildTemplateFiles(selectedTemplate, templateContent) {
  const dockerfile = new File([new Blob([templateContent], { type: 'text/plain' })], 'Dockerfile', {
    type: 'text/plain',
  });
  const filesToUpload = [dockerfile];

  if (selectedTemplate === 'web') {
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <title>CTFGuide Challenge</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; margin-top: 50px; }
        h1 { color: #4A90E2; }
    </style>
</head>
<body>
    <h1>Hello from CTFGuide!</h1>
    <p>This is a sample web challenge container.</p>
</body>
</html>`;
    filesToUpload.push(
      new File([new Blob([htmlContent], { type: 'text/html' })], 'index.html', {
        type: 'text/html',
      })
    );
  } else if (selectedTemplate === 'ctf') {
    const flagContent = 'CTFGuide{sample_flag_replace_me_with_real_flag}';
    filesToUpload.push(
      new File([new Blob([flagContent], { type: 'text/plain' })], 'flag.txt', {
        type: 'text/plain',
      })
    );
    const challengeContent = `#include <stdio.h>
#include <stdlib.h>

int main() {
    char buffer[64];
    printf("Welcome to the CTFGuide challenge!\\n");
    printf("Enter the secret code: ");
    gets(buffer); // Intentionally vulnerable
    printf("You entered: %s\\n", buffer);
    return 0;
}`;
    filesToUpload.push(
      new File([new Blob([challengeContent], { type: 'text/plain' })], 'challenge', {
        type: 'text/plain',
      })
    );
  }

  return filesToUpload;
}

/** Build multipart FormData for image upload and validate required Dockerfile presence. */
export function buildImageUploadFormData({
  imageNameInput,
  descriptionInput,
  userId,
  uploadType,
  uploadedFiles,
}) {
  const imageName = sanitizeImageName(imageNameInput);
  const body = new FormData();
  body.append('name', imageName);
  body.append('description', descriptionInput || 'Container image');
  body.append('port', '80');
  body.append('creatorId', userId);

  if (uploadType === 'dockerfile') {
    const hasDockerfile = uploadedFiles.some((f) => f.name.toLowerCase() === 'dockerfile');
    if (!hasDockerfile) {
      return { error: 'A Dockerfile is required for Dockerfile upload type.' };
    }
    uploadedFiles.forEach((file) => {
      if (file.name.toLowerCase() === 'dockerfile') {
        body.append('dockerfile', file);
      } else {
        body.append('files', file);
      }
    });
  } else {
    body.append('archive', uploadedFiles[0]);
  }

  return { body };
}

/** Normalize Docker image metadata into flat display rows for ImageCard. */
export function getImageDisplayMeta(image) {
  const imageName = image.name || image.fullName || image.repo || '';
  const tag = image.fullName || (image.RepoTags && image.RepoTags[0]) || '';
  const uniqueKey = image.id || `${imageName}__${tag}`;
  const createdRaw =
    image.created || (image.Created ? new Date(image.Created * 1000).toISOString() : null);
  const size =
    image.size || (image.Size ? `${(image.Size / (1024 * 1024)).toFixed(2)} MB` : null);

  const rows = [
    { key: 'name', label: 'Name', value: imageName, breakAll: true },
    { key: 'tag', label: 'Tag', value: tag, breakAll: true },
    { key: 'created', label: 'Created', value: formatUtcDateTime(createdRaw, 'N/A') },
    { key: 'size', label: 'Size', value: size || 'N/A' },
  ];
  if (image.fullName) {
    rows.push({ key: 'fullName', label: 'Full Name', value: image.fullName });
  }
  if (image.description) {
    rows.push({ key: 'description', label: 'Description', value: image.description });
  }
  if (image.RepoTags && image.RepoTags.length > 0) {
    rows.push({ key: 'repoTags', label: 'Tags', value: image.RepoTags.join(', ') });
  }
  if (image.Labels) {
    rows.push({
      key: 'labels',
      label: 'Labels',
      value: Object.entries(image.Labels)
        .map(([k, v]) => `${k}:${v}`)
        .join(', '),
    });
  }

  return { uniqueKey, imageName, rows };
}

/** Upload a built image archive or Dockerfile bundle and return parsed payload or error. */
export async function uploadDockerImageRequest({ headers, body }) {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers/upload`,
    { method: 'POST', headers, body }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const errData = safeJsonParse(errText, { error: errText });
    const message =
      errData?.error || errData?.message || `Failed to upload (HTTP ${response.status})`;
    return { ok: false, message };
  }

  const responseText = await response.text();
  const data = safeJsonParse(responseText, {});
  return { ok: true, data };
}

/** Filter user Docker images by name and tag. */
export function filterImages(userImages, imageSearch, imageTagFilter) {
  const searchLower = imageSearch.toLowerCase();
  const tagLower = imageTagFilter.toLowerCase();
  return userImages.filter((img) => {
    const name = (img.name || img.fullName || '').toLowerCase();
    const tag = (img.fullName || (img.RepoTags && img.RepoTags[0]) || '').toLowerCase();
    return name.includes(searchLower) && (!tagLower || tag.includes(tagLower));
  });
}

/** Filter containers by search term and exposed port. */
export function filterContainers(containers, containerSearch, containerPortFilter) {
  const search = containerSearch.toLowerCase();
  return containers.filter((container) => {
    const subdomain = (container.subdomain || '').toLowerCase();
    const containerName = (container.containerName || '').toLowerCase();
    const imageName = (container.imageName || '').toLowerCase();
    const chalId = (container.challengeId || '').toLowerCase();
    const port = (container.port ?? '').toString();
    const portMatch = containerPortFilter ? port === containerPortFilter : true;
    const textMatch =
      subdomain.includes(search) ||
      containerName.includes(search) ||
      imageName.includes(search) ||
      chalId.includes(search);
    return textMatch && portMatch;
  });
}

/** Build lookup maps from challenge ID to display name and URL slug. */
export function buildChallengeMaps(challengeList) {
  const challengeIdToName = {};
  const challengeIdToSlug = {};
  challengeList.forEach((chal) => {
    if (chal && chal.id) {
      challengeIdToName[chal.id] = chal.name || chal.title || chal.slug || chal.id;
      challengeIdToSlug[chal.id] = chal.slug || chal.id;
    }
  });
  return { challengeIdToName, challengeIdToSlug };
}

/** Extract the latest autogenerated deployment domain from build log entries. */
export function extractDeployedDomain(buildLogs) {
  let domain = '';
  buildLogs.forEach((entry) => {
    const match = entry.text.match(/\[DOMAIN\]\s*(https?:\/\/\S+)/);
    if (match) domain = match[1];
  });
  return domain;
}

/** Return true if build logs contain the deployment verification marker. */
export function hasDeploySuccessLog(buildLogs) {
  return buildLogs.some((entry) => entry.text.includes('Discordbot/2.0; +https://discordapp.com'));
}

/** Split a log line into plain-text and URL segments with stable identifiers. */
export function splitLogLineParts(entry) {
  const cleanLine = entry.text.replace(/^data: ?/, '');
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const rawParts = cleanLine.split(urlRegex);
  let offset = 0;

  return rawParts.map((part) => {
    const key = `${entry.id}-${offset}`;
    offset += part.length;
    return {
      key,
      text: part,
      isUrl: /^https?:\/\/[^\s]+$/.test(part),
    };
  });
}

/** Read a streaming text response line by line and invoke onLines with non-empty lines. */
export async function readLogStream(response, onLines) {
  if (!response.body) {
    throw new Error('No response body');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let done = false;

  while (!done) {
    const { value, done: doneReading } = await reader.read();
    done = doneReading;
    if (value) {
      const chunk = decoder.decode(value);
      const lines = chunk.split(/\r?\n/).filter((line) => line.trim());
      if (lines.length > 0) {
        onLines(lines);
      }
    }
  }
}
