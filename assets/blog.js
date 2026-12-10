const filters = document.querySelector('.blog-filters');
const buttons = [...filters.querySelectorAll('[data-topic]')];
const posts = [...document.querySelectorAll('#blog-posts > li')];
const count = document.getElementById('article-count');

for (const button of buttons) {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    let visible = 0;

    for (const post of posts) {
      post.hidden = topic !== 'all' && !post.dataset.topics.split(' ').includes(topic);
      if (!post.hidden) visible++;
    }

    for (const other of buttons) {
      other.setAttribute('aria-pressed', String(other === button));
    }

    const label = topic === 'all' ? '' : ` · ${button.textContent}`;
    count.textContent = `${visible} ${visible === 1 ? 'post' : 'posts'}${label} · Newest first`;
  });
}

filters.hidden = false;
