/* ===================== Login / Signup ===================== */
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');

// Show Signup Form
if(showSignup){
  showSignup.addEventListener('click', e=>{
    e.preventDefault();
    loginForm.classList.remove('active');
    signupForm.classList.add('active');
  });
}

// Show Login Form
if(showLogin){
  showLogin.addEventListener('click', e=>{
    e.preventDefault();
    signupForm.classList.remove('active');
    loginForm.classList.add('active');
  });
}

// Signup
if(signupForm){
  signupForm.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    localStorage.setItem('user', JSON.stringify({name,email,password}));
    alert('Signup successful! Please login.');
    signupForm.reset();
    signupForm.classList.remove('active');
    loginForm.classList.add('active');
  });
}

// Login
if(loginForm){
  loginForm.addEventListener('submit', e=>{
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const user = JSON.parse(localStorage.getItem('user'));
    if(user && user.email===email && user.password===password){
      localStorage.setItem('loggedInUser', JSON.stringify(user));
      window.location.href='feed.html';
    } else alert('Invalid credentials!');
  });
}

/* ===================== Feed Functionality ===================== */
if(window.location.pathname.includes('feed.html')){
  const userName = document.getElementById('userName');
  const logoutBtn = document.getElementById('logoutBtn');
  const themeToggle = document.getElementById('themeToggle');
  const feed = document.getElementById('feed');

  const loggedUser = JSON.parse(localStorage.getItem('loggedInUser'));
  if(userName) userName.textContent = loggedUser.name;

  logoutBtn.addEventListener('click', ()=>{
    localStorage.removeItem('loggedInUser');
    window.location.href='index.html';
  });

  // Dark/Light Mode
  let darkMode = false;
  themeToggle.addEventListener('click', ()=>{
    darkMode = !darkMode;
    document.body.classList.toggle('dark-mode', darkMode);
  });

  // Posts array
  let posts = JSON.parse(localStorage.getItem('posts')) || [];

  /* ===================== Render Posts ===================== */
  function renderPosts(postsArr=posts){
    feed.innerHTML='';
    postsArr.forEach((p,index)=>{
      const div = document.createElement('div');
      div.className='post-card';
      div.innerHTML=`
        <div class="post-header d-flex align-items-center mb-2">
          <img src="https://t4.ftcdn.net/jpg/04/31/64/75/360_F_431647519_usrbQ8Z983hTYe8zgA7t1XVc5fEtqcpa.jpg" class="avatar rounded-circle me-2">
          <div>
            <div><b>${p.user}</b></div>
            <div class="text-muted" style="font-size:0.85rem">${p.time}</div>
          </div>
        </div>

        <p>${p.text}</p>
        ${p.img?`<img src="${p.img}" class="post-image mb-2 rounded">`:''}

        <div class="d-flex post-footer gap-3 mb-2">
          <button class="likeBtn btn btn-sm btn-outline-danger">❤️ ${p.likes}</button>
          <button class="deleteBtn btn btn-sm btn-outline-secondary">🗑 Delete</button>
        </div>

        <!-- Comment Section -->
        <div class="comment-section mt-2">
          <div class="existing-comments mb-2"></div>
          <input type="text" class="form-control comment-input my-3" placeholder="Add a comment...">
          <button class="btn btn-sm  add-comment-btn w-100" style= " background-color: #31036d; color: #ffffff;">Comment</button>
        </div>
      `;
      feed.appendChild(div);

      // Initialize comments array
      if(!p.comments) p.comments=[];

      const existingCommentsDiv = div.querySelector('.existing-comments');
      const commentInput = div.querySelector('.comment-input');
      const addCommentBtn = div.querySelector('.add-comment-btn');

      // Render comments
      function renderComments(){
        existingCommentsDiv.innerHTML='';
        p.comments.forEach(c=>{
          const pEl = document.createElement('p');
          pEl.innerHTML = `<b>${c.user}</b> (${c.time}): ${c.text}`;
          existingCommentsDiv.appendChild(pEl);
        });
      }
      renderComments();

      // Add new comment
      addCommentBtn.addEventListener('click', ()=>{
        const text = commentInput.value.trim();
        if(text==='') return;
        const comment = {
          user: loggedUser.name,
          text,
          time: new Date().toLocaleTimeString()
        };
        p.comments.push(comment);
        posts[index]=p;
        localStorage.setItem('posts', JSON.stringify(posts));
        commentInput.value='';
        renderComments();
      });

      // Like button
      const likeBtn = div.querySelector('.likeBtn');
      likeBtn.addEventListener('click', ()=>{
        p.likes = p.likes===0?1:0;
        posts[index]=p;
        localStorage.setItem('posts', JSON.stringify(posts));
        renderPosts();
      });

      // Delete button
      div.querySelector('.deleteBtn').addEventListener('click', ()=>{
        if(confirm('Delete this post?')){
          posts.splice(index,1);
          localStorage.setItem('posts', JSON.stringify(posts));
          renderPosts();
        }
      });
    });
  }

  renderPosts();

  /* ===================== Create Post ===================== */
  const postBtn = document.getElementById('postBtn');
  postBtn.addEventListener('click', ()=>{
    const text = document.getElementById('postText').value.trim();
    const fileInput = document.getElementById('postImageFile');
    if(text==='') return alert('Post cannot be empty');

    // Handle image file
    if(fileInput.files.length > 0){
      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = function(e){
        addPost(text, e.target.result); // Base64 image
      }
      reader.readAsDataURL(file);
    } else {
      addPost(text, null);
    }

    document.getElementById('postText').value='';
    fileInput.value='';
  });

  function addPost(text,img){
    const post = {
      user: loggedUser.name,
      time: new Date().toLocaleString(),
      text,
      img,
      likes:0,
      comments:[]
    };
    posts.unshift(post);
    localStorage.setItem('posts', JSON.stringify(posts));
    renderPosts();
  }

  /* ===================== Search Posts ===================== */
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', ()=>{
    const value = searchInput.value.toLowerCase();
    const filtered = posts.filter(p=>p.text.toLowerCase().includes(value));
    renderPosts(filtered);
  });

  /* ===================== Sort Posts ===================== */
  const sortSelect = document.getElementById('sortSelect');
  sortSelect.addEventListener('change', ()=>{
    let sorted = [...posts];
    if(sortSelect.value==='latest') sorted.sort((a,b)=>new Date(b.time)-new Date(a.time));
    if(sortSelect.value==='oldest') sorted.sort((a,b)=>new Date(a.time)-new Date(b.time));
    if(sortSelect.value==='mostLiked') sorted.sort((a,b)=>b.likes-a.likes);
    renderPosts(sorted);
  });
}
