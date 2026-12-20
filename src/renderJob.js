const REQUIRED_SCENE_FIELDS = [
  'narration',
  'visualPrompt',
  'characterMotion',
  'cameraMotion',
  'backgroundMotion',
];

export function validateNaglokRenderRequest(project) {
  const errors = [];
  if (!project || typeof project !== 'object' || Array.isArray(project)) {
    return { valid: false, errors: ['Project must be an object.'] };
  }
  const metadata = project.metadata;
  if (!metadata || typeof metadata !== 'object') {
    errors.push('Project metadata is required.');
  } else {
    if (metadata.aspectRatio !== '16:9') errors.push('Project aspect ratio must be 16:9.');
    if (metadata.sceneDurationSeconds !== 10) errors.push('Scene duration must be 10 seconds.');
  }
  if (!Array.isArray(project.scenes)) {
    errors.push('Project scenes must be an array of 180 scenes.');
  } else {
    if (project.scenes.length !== 180) errors.push('Project must contain exactly 180 scenes.');
    project.scenes.forEach((scene, index) => {
      if (!scene || typeof scene !== 'object') {
        errors.push(`Scene ${index + 1} must be an object.`);
        return;
      }
      if (scene.startSeconds !== index * 10 || scene.endSeconds !== (index + 1) * 10) {
        errors.push(`Scene ${index + 1} must cover exactly 10 seconds in timeline order.`);
      }
      for (const field of REQUIRED_SCENE_FIELDS) {
        if (typeof scene[field] !== 'string' || !scene[field].trim()) {
          errors.push(`Scene ${index + 1} is missing ${field}.`);
        }
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

export function createRenderJob(project, now = new Date()) {
  const validation = validateNaglokRenderRequest(project);
  if (!validation.valid) {
    const error = new Error('Invalid Naglok render project.');
    error.details = validation.errors;
    throw error;
  }
  const timestamp = now.toISOString();
  return {
    id: `naglok-${now.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
    status: 'queued',
    title: project.metadata.title || 'Naglok 30-minute video',
    sceneCount: project.scenes.length,
    durationSeconds: project.metadata.targetDurationSeconds || 1800,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
