const sampleInternships = [
  {
    id: 'frontend', title: 'Frontend Developer Intern', company: 'PixelCraft Studio', mark: 'P', color: 'sage',
    category: 'Development', location: 'Remote', months: 3, stipend: 12000, skills: ['HTML', 'CSS', 'JavaScript'],
    description: 'Build and test responsive web pages with our design team. You’ll turn mockups into accessible interfaces and improve existing website components.',
    requirements: 'Basic HTML, CSS and JavaScript. A small website or coursework project is welcome.'
  },
  {
    id: 'design', title: 'UI/UX Design Intern', company: 'Bloom Design Co.', mark: 'B', color: 'linen',
    category: 'Design', location: 'Bengaluru', months: 4, stipend: 15000, skills: ['Figma', 'Prototyping', 'User Research'],
    description: 'Help design a simpler onboarding experience. You’ll sketch user flows, build prototypes and take notes during usability sessions.',
    requirements: 'Familiarity with Figma and an interest in user research. Share a sample design if you have one.'
  },
  {
    id: 'marketing', title: 'Digital Marketing Intern', company: 'GrowthGrid', mark: 'G', color: 'fern',
    category: 'Marketing', location: 'Remote', months: 2, stipend: 8000, skills: ['SEO', 'Social Media', 'Analytics'],
    description: 'Support weekly campaigns by researching keywords, preparing social posts and summarising campaign performance.',
    requirements: 'Clear writing skills and a willingness to learn basic SEO and analytics.'
  },
  {
    id: 'data', title: 'Data Analyst Intern', company: 'MetricWorks', mark: 'M', color: 'mist',
    category: 'Data', location: 'Mumbai', months: 6, stipend: 18000, skills: ['Excel', 'SQL', 'Python'],
    description: 'Clean and summarise business data, build basic dashboards and help the team answer questions with weekly reports.',
    requirements: 'Comfort with spreadsheets and basic SQL. Experience with Python is helpful.'
  },
  {
    id: 'writing', title: 'Content Writing Intern', company: 'Papertrail Media', mark: 'P', color: 'stone',
    category: 'Content', location: 'Remote', months: 3, stipend: 9000, skills: ['Writing', 'Editing', 'Research'],
    description: 'Research and draft short articles, edit copy and collaborate with the editorial team on its publishing calendar.',
    requirements: 'Strong written English and attention to detail. Coursework samples are welcome.'
  },
  {
    id: 'python', title: 'Python Developer Intern', company: 'Stackroot Labs', mark: 'S', color: 'sand',
    category: 'Development', location: 'Pune', months: 4, stipend: 14000, skills: ['Python', 'Git', 'APIs'],
    description: 'Work with a mentor to maintain small Python tools, integrate simple APIs and document your changes.',
    requirements: 'Basic Python and Git skills. Some experience writing or testing a small script is helpful.'
  }
];

const get = (id) => document.getElementById(id);
const categories = ['All categories', ...new Set(sampleInternships.map((job) => job.category)), 'Other'];
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
const dialog = get('listing-dialog');
const dialogContent = get('dialog-content');
const cardGrid = get('cards');
const locationFilter = get('location');
const search = get('search');
const sort = get('sort');
const views = {
  browse: ['Explore internships', 'Find a role that fits your skills and interests.'],
  saved: ['Saved internships', 'Keep track of roles you want to revisit.'],
  applications: ['My applications', 'Review the applications you’ve submitted in this browser.']
};

let saved = readList('saved');
let applications = readList('applications');
let employerListings = readList('listings');
let category = categories[0];
let query = '';
let view = 'browse';
let toastTimer;
let dialogTrigger;

function readList(key) {
  try {
    const items = JSON.parse(localStorage.getItem(`internlane-${key}`));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function storeList(key, items) {
  try {
    localStorage.setItem(`internlane-${key}`, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function notify(message) {
  const toast = get('toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 3000);
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
}

function allInternships() {
  return [...employerListings, ...sampleInternships];
}

function updateBookmark(button, job) {
  const isSaved = saved.includes(job.id);
  button.setAttribute('aria-pressed', String(isSaved));
  button.setAttribute('aria-label', `Save ${job.title}`);
}

function toggleBookmark(button, job) {
  const isSaved = saved.includes(job.id);
  const updated = isSaved ? saved.filter((id) => id !== job.id) : [...saved, job.id];
  if (!storeList('saved', updated)) {
    notify('Your browser could not update saved internships.');
    return;
  }
  saved = updated;
  notify(isSaved ? 'Internship removed from saved roles.' : 'Internship saved.');
  if (view === 'saved') {
    renderCards();
    (cardGrid.querySelector('button') || get('section-title')).focus();
  } else {
    updateBookmark(button, job);
  }
}

function applicationFor(job) {
  return applications.find((application) => application?.jobId === job.id);
}

function createCard(job) {
  const card = get('card-template').content.cloneNode(true);
  const mark = card.querySelector('.company-mark');
  mark.classList.add(job.color);
  mark.textContent = job.mark;
  card.querySelector('h3').textContent = job.title;
  card.querySelector('.company-name').textContent = job.company;
  card.querySelector('.job-location').textContent = job.location;
  card.querySelector('.job-duration').textContent = `${job.months} ${job.months === 1 ? 'month' : 'months'}`;
  card.querySelector('.stipend strong').textContent = money.format(job.stipend);
  const tags = card.querySelector('.tags');
  const application = applicationFor(job);
  const labels = view === 'applications' && application ? ['Submitted'] : [...job.skills];
  if (job.closed) labels.unshift('Closed');
  renderTags(tags, labels);

  const bookmark = card.querySelector('.save-button');
  updateBookmark(bookmark, job);
  bookmark.addEventListener('click', () => toggleBookmark(bookmark, job));
  const detail = card.querySelector('.details-button');
  const detailLabel = view === 'applications' ? 'View application' : 'View details';
  detail.querySelector('span').textContent = detailLabel;
  detail.setAttribute('aria-label', `${detailLabel} for ${job.title}`);
  detail.addEventListener('click', () => {
    dialogTrigger = detail;
    showDetails(job);
    dialog.showModal();
  });
  return card;
}

function matchingJobs() {
  const internships = allInternships();
  if (view === 'saved') return internships.filter((job) => saved.includes(job.id));
  if (view === 'applications') {
    return applications.map((entry) => internships.find((job) => job.id === entry?.jobId)).filter(Boolean);
  }

  const matching = internships.filter((job) => {
    const searchableText = [job.title, job.company, job.category, job.location, ...job.skills].join(' ').toLowerCase();
    return !job.closed && query.split(/\s+/).every((word) => searchableText.includes(word))
      && (category === categories[0] || job.category === category)
      && (!locationFilter.value || job.location === locationFilter.value);
  });
  if (sort.value === 'stipend') matching.sort((a, b) => b.stipend - a.stipend);
  if (sort.value === 'duration') matching.sort((a, b) => a.months - b.months);
  return matching;
}

function renderEmptyState() {
  const messages = {
    browse: ['No internships found', 'Try a different keyword or clear your filters.', 'Clear filters'],
    saved: ['No saved internships yet', 'Use the bookmark button on a listing to save it here.', 'Browse internships'],
    applications: ['No applications yet', 'Open a listing to view its details and apply.', 'Browse internships']
  };
  const [title, message, label] = messages[view];
  const empty = document.createElement('div');
  empty.className = 'empty-state';
  empty.innerHTML = `<h3>${title}</h3><p>${message}</p><button type="button" class="button button-secondary">${label}</button>`;
  empty.querySelector('button').addEventListener('click', () => {
    if (view !== 'browse') {
      window.location.hash = 'browse';
      return;
    }
    search.value = query = locationFilter.value = '';
    category = categories[0];
    updateCategories();
    renderCards();
    get('section-title').focus();
  });
  cardGrid.append(empty);
}

function renderCards() {
  const jobs = matchingJobs();
  const noun = view === 'applications' ? 'application' : 'internship';
  get('result-count').textContent = `${jobs.length} ${noun}${jobs.length === 1 ? '' : 's'}${view === 'browse' ? ' found' : ''}`;
  cardGrid.replaceChildren(...jobs.map(createCard));
  if (!jobs.length) renderEmptyState();
}

function renderView(moveFocus = false) {
  const hash = window.location.hash.slice(1);
  const isEmployer = hash === 'employer';
  view = isEmployer || Object.hasOwn(views, hash) ? hash : 'browse';
  const isBrowse = view === 'browse';
  const heading = get('section-title');
  get('hero').hidden = get('filters').hidden = get('sort-control').hidden = !isBrowse;
  get('applicant-nav').hidden = get('listings').hidden = isEmployer;
  get('employer-panel').hidden = !isEmployer;
  get('applicant-link').setAttribute('aria-current', String(!isEmployer));
  get('employer-link').setAttribute('aria-current', String(isEmployer));
  for (const link of get('applicant-nav').querySelectorAll('a')) {
    if (link.hash === `#${view}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (isEmployer) {
    renderEmployer();
  } else {
    heading.textContent = views[view][0];
    heading.setAttribute('aria-level', isBrowse ? '2' : '1');
    get('section-description').textContent = views[view][1];
    updateLocations();
    renderCards();
  }
  if (moveFocus) {
    window.scrollTo(0, 0);
    (isEmployer ? get('employer-title') : heading).focus({ preventScroll: true });
  }
}

function updateCategories() {
  for (const button of document.querySelectorAll('.filter-button')) {
    button.setAttribute('aria-pressed', String(button.textContent === category));
  }
}

function updateLocations() {
  const current = locationFilter.value;
  const locations = new Set(allInternships().filter((job) => !job.closed).map((job) => job.location));
  locationFilter.replaceChildren(new Option('All locations', ''));
  for (const location of locations) locationFilter.add(new Option(location, location));
  locationFilter.value = locations.has(current) ? current : '';
}

function renderTags(container, labels) {
  for (const label of labels) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = label;
    container.append(tag);
  }
}

function showDetails(job, focusTitle = false) {
  const application = applicationFor(job);
  dialogContent.innerHTML = `
    <div class="company-mark" aria-hidden="true"></div>
    <h2 id="dialog-title" tabindex="-1"></h2>
    <p class="company-name"></p>
    <div class="job-meta"><span>${icon('pin')}<span id="detail-location"></span></span><span>${icon('clock')}<span id="detail-duration"></span></span></div>
    <div class="tags"></div>
    <p class="stipend"><strong></strong><span> / month</span></p>
    <h3>About the role</h3><p class="dialog-description" id="detail-description"></p>
    <h3>What you’ll need</h3><p class="dialog-description" id="detail-requirements"></p>
    <div class="dialog-actions">
      ${application || job.closed ? '<p class="application-status" id="application-status"></p>' : '<button class="button button-primary" id="apply-button" type="button">Apply now</button>'}
    </div>`;

  const mark = dialogContent.querySelector('.company-mark');
  mark.classList.add(job.color);
  mark.textContent = job.mark;
  get('dialog-title').textContent = job.title;
  dialogContent.querySelector('.company-name').textContent = job.company;
  get('detail-location').textContent = job.location;
  get('detail-duration').textContent = `${job.months} ${job.months === 1 ? 'month' : 'months'}`;
  renderTags(dialogContent.querySelector('.tags'), job.skills);
  dialogContent.querySelector('.stipend strong').textContent = money.format(job.stipend);
  get('detail-description').textContent = job.description;
  get('detail-requirements').textContent = job.requirements;

  if (application) {
    const submitted = new Date(application.submittedAt);
    get('application-status').textContent = Number.isNaN(submitted.getTime())
      ? 'Application submitted.' : `Application submitted on ${date.format(submitted)}.`;
  } else if (job.closed) {
    get('application-status').textContent = 'This listing is closed to new applications.';
  } else {
    get('apply-button').addEventListener('click', () => showApplicationForm(job));
  }
  if (focusTitle) get('dialog-title').focus();
}

function showApplicationForm(job) {
  dialogContent.innerHTML = `
    <h2 id="dialog-title" tabindex="-1">Apply for this internship</h2>
    <p class="company-name"></p>
    <form class="application-form" id="application-form">
      <p class="company-name">This is a demo listing. Your application is stored in this browser.</p>
      <label>Full name<input name="name" autocomplete="name" maxlength="100" required></label>
      <label>Email address<input name="email" type="email" autocomplete="email" maxlength="160" required></label>
      <label>Why are you interested?<textarea name="message" rows="4" maxlength="1000" required></textarea></label>
      <label>Résumé or portfolio link (optional)<input name="portfolio" type="url" maxlength="500" placeholder="https://example.com/portfolio"></label>
      <p class="form-error" id="form-error" role="alert" hidden></p>
      <div class="dialog-actions">
        <button class="button button-primary" type="submit">Submit application</button>
        <button class="button button-secondary" id="back-button" type="button">Back to details</button>
      </div>
    </form>`;
  dialogContent.querySelector('.company-name').textContent = `${job.title} · ${job.company}`;
  get('dialog-title').focus();
  get('back-button').addEventListener('click', () => showDetails(job, true));
  get('application-form').addEventListener('submit', (event) => submitApplication(event, job));
}

function submitApplication(event, job) {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget));
  for (const name of Object.keys(fields)) fields[name] = fields[name].trim();
  const error = get('form-error');
  if (!fields.name || !fields.message) {
    error.textContent = 'Enter your name and a brief message about your interest.';
    error.hidden = false;
    return;
  }
  if (fields.portfolio && !/^https?:\/\//i.test(fields.portfolio)) {
    error.textContent = 'Use an http or https link for your résumé or portfolio.';
    error.hidden = false;
    return;
  }
  const liveListing = readList('listings').find((listing) => listing.id === job.id);
  if (liveListing?.closed) {
    showDetails(liveListing, true);
    return;
  }
  applications = readList('applications');
  if (applicationFor(job)) {
    showDetails(job, true);
    return;
  }
  const updated = [{ ...fields, jobId: job.id, submittedAt: new Date().toISOString() }, ...applications];
  if (!storeList('applications', updated)) {
    error.textContent = 'Your browser could not save this application. Check that local storage is available and try again.';
    error.hidden = false;
    return;
  }
  applications = updated;
  showDetails(job, true);
}

function renderEmployer(focusListingId) {
  const list = get('employer-list');
  const count = employerListings.length;
  get('employer-count').textContent = `${count} ${count === 1 ? 'listing' : 'listings'}`;
  list.replaceChildren();

  if (!count) {
    list.innerHTML = '<div class="empty-state"><h3>No listings yet</h3><p>Post an internship to make it available in the applicant panel.</p></div>';
    return;
  }

  for (const job of employerListings) {
    const listing = document.createElement('article');
    listing.className = 'employer-listing';
    listing.innerHTML = `
      <div class="listing-summary">
        <span class="listing-status"></span>
        <h3></h3>
        <p class="company-name"></p>
      </div>
      <div class="listing-actions">
        <button class="button button-primary review-button" type="button"></button>
        <button class="button button-secondary edit-button" type="button">Edit</button>
        <button class="button button-secondary visibility-button" type="button"></button>
      </div>`;
    listing.querySelector('.listing-status').textContent = job.closed ? 'Closed' : 'Open';
    listing.querySelector('.listing-status').classList.toggle('listing-closed', job.closed);
    listing.querySelector('h3').textContent = job.title;
    listing.querySelector('.company-name').textContent = `${job.company} · ${job.location}`;

    const review = listing.querySelector('.review-button');
    const edit = listing.querySelector('.edit-button');
    const visibility = listing.querySelector('.visibility-button');
    const applicationCount = applications.filter((application) => application?.jobId === job.id).length;
    review.textContent = `Applications (${applicationCount})`;
    review.setAttribute('aria-label', `Applications for ${job.title} (${applicationCount})`);
    edit.setAttribute('aria-label', `Edit ${job.title}`);
    visibility.textContent = job.closed ? 'Reopen listing' : 'Close listing';
    visibility.setAttribute('aria-label', `${visibility.textContent} for ${job.title}`);
    review.addEventListener('click', () => showApplicants(job, review));
    edit.addEventListener('click', () => showListingForm(edit, job));
    visibility.addEventListener('click', () => changeListingVisibility(job.id));
    list.append(listing);
    if (focusListingId === job.id) visibility.focus();
  }
}

function showListingForm(trigger, job = null) {
  dialogTrigger = trigger;
  dialogContent.replaceChildren(get('listing-form-template').content.cloneNode(true));
  get('dialog-title').textContent = job ? 'Edit internship' : 'Post an internship';
  const form = get('listing-form');
  form.querySelector('button[type="submit"]').textContent = job ? 'Save changes' : 'Publish internship';
  for (const name of categories.slice(1)) form.elements.category.add(new Option(name, name));
  if (job) {
    for (const field of ['title', 'company', 'category', 'location', 'months', 'stipend', 'description', 'requirements']) {
      form.elements[field].value = job[field];
    }
    form.elements.skills.value = job.skills.join(', ');
  }
  form.addEventListener('submit', (event) => saveListing(event, job?.id));
  dialog.showModal();
  get('dialog-title').focus();
}

function saveListing(event, jobId) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form));
  for (const name of Object.keys(fields)) fields[name] = fields[name].trim();
  const error = form.querySelector('.form-error');
  if (['title', 'company', 'location', 'description', 'requirements'].some((key) => !fields[key])) {
    error.textContent = 'Complete all required fields.';
    error.hidden = false;
    return;
  }

  const listings = readList('listings');
  const existing = listings.find((listing) => listing.id === jobId);
  if (jobId && !existing) {
    error.textContent = 'This listing is no longer available. Reopen the employer panel to see your listings.';
    error.hidden = false;
    return;
  }
  const listing = {
    ...existing,
    ...fields,
    id: existing?.id ?? `listing-${Date.now()}-${crypto.getRandomValues(new Uint32Array(1))[0]}`,
    closed: existing?.closed ?? false,
    color: 'sage',
    mark: Array.from(fields.company)[0].toUpperCase(),
    months: Number(fields.months),
    stipend: Number(fields.stipend),
    skills: fields.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
  };
  const updated = existing ? listings.map((item) => item.id === jobId ? listing : item) : [listing, ...listings];
  if (!storeList('listings', updated)) {
    error.textContent = 'Your browser could not save this listing.';
    error.hidden = false;
    return;
  }
  employerListings = updated;
  dialog.close();
  renderEmployer();
  get('post-listing').focus();
  notify(existing ? 'Internship updated.' : 'Internship published to the applicant panel.');
}

function changeListingVisibility(jobId) {
  const listings = readList('listings');
  const listing = listings.find((item) => item.id === jobId);
  if (!listing) {
    employerListings = listings;
    renderEmployer();
    notify('This listing is no longer available.');
    return;
  }
  const updated = listings.map((item) => item.id === jobId ? { ...item, closed: !item.closed } : item);
  if (!storeList('listings', updated)) {
    notify('Your browser could not update this listing.');
    return;
  }
  employerListings = updated;
  renderEmployer(jobId);
  notify(listing.closed ? 'Internship reopened.' : 'Internship closed to new applications.');
}

function showApplicants(job, trigger) {
  dialogTrigger = trigger;
  dialogContent.innerHTML = `
    <h2 id="dialog-title" tabindex="-1">Applications</h2>
    <p class="company-name"></p>
    <div class="applicant-list"></div>`;
  dialogContent.querySelector('.company-name').textContent = job.title;
  const list = dialogContent.querySelector('.applicant-list');
  const submissions = applications.filter((application) => application?.jobId === job.id);
  if (!submissions.length) list.innerHTML = '<p class="dialog-description">No applications yet.</p>';
  for (const application of submissions) {
    const item = document.createElement('article');
    item.className = 'applicant-entry';
    item.innerHTML = '<h3></h3><p class="company-name"></p><p class="applicant-message"></p>';
    item.querySelector('h3').textContent = application.name;
    item.querySelector('.company-name').textContent = application.email;
    item.querySelector('.applicant-message').textContent = application.message;
    if (/^https?:\/\//i.test(application.portfolio)) {
      const link = document.createElement('a');
      link.className = 'portfolio-link';
      link.textContent = 'Résumé or portfolio';
      link.href = application.portfolio;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      item.append(link);
    }
    list.append(item);
  }
  dialog.showModal();
  get('dialog-title').focus();
}

for (const name of categories) {
  const button = document.createElement('button');
  button.className = 'filter-button';
  button.type = 'button';
  button.textContent = name;
  button.addEventListener('click', () => {
    category = name;
    updateCategories();
    renderCards();
  });
  document.querySelector('.category-filters').append(button);
}

get('search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  query = search.value.trim().toLowerCase();
  renderCards();
  get('section-title').focus();
});
search.addEventListener('input', () => {
  query = search.value.trim().toLowerCase();
  renderCards();
});
locationFilter.addEventListener('change', renderCards);
sort.addEventListener('change', renderCards);
get('post-listing').addEventListener('click', (event) => showListingForm(event.currentTarget));
dialog.addEventListener('close', () => {
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
});
window.addEventListener('hashchange', () => {
  if (window.location.hash === '#main') return;
  if (dialog.open) dialog.close();
  renderView(true);
});
window.addEventListener('storage', (event) => {
  if (event.key === null || ['internlane-saved', 'internlane-applications', 'internlane-listings'].includes(event.key)) {
    saved = readList('saved');
    applications = readList('applications');
    employerListings = readList('listings');
    renderView();
  }
});

updateCategories();
renderView();
