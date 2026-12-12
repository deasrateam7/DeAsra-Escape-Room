window.TIME_MACHINE_CONTENT_READY = fetch('./content.json')
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Unable to load Gig Working content (${response.status}).`);
    }
    return response.json();
  })
  .then((content) => {
    if (!content.knowledgeBoxes || !Array.isArray(content.finalMCQs)) {
      throw new Error('Gig Working content is missing assessment data.');
    }
    window.TIME_MACHINE_CONTENT = content;
    window.LEARNING_CONTENT = content.knowledgeBoxes;
    return content;
  });
