// @ts-nocheck

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
getAuth,
createUserWithEmailAndPassword,
signInWithEmailAndPassword,
updateProfile,
sendPasswordResetEmail,
onAuthStateChanged,
signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
getFirestore,
doc,
setDoc,
getDoc,
addDoc,
deleteDoc,
getDocs,
collection,
query,
orderBy,
limit,
serverTimestamp,
onSnapshot
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
apiKey: "AIzaSyB0Szx9IUmUlCKIgpcnqek0abMWpbd3KMA",
authDomain: "nova-a4f5f.firebaseapp.com",
projectId: "nova-a4f5f",
storageBucket: "nova-a4f5f.firebasestorage.app",
messagingSenderId: "166687881016",
appId: "1:166687881016:web:4f96fd3cc8a12b30d3b3cd",
measurementId: "G-DP6KPM9CC3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ELEMENTS
const $ = id => document.getElementById(id);

const authSection = $("authSection");
const appSection = $("appSection");
const authForm = $("authForm");
const nameGroup = $("nameGroup");
const displayNameInput = $("displayName");
const emailInput = $("email");
const passwordInput = $("password");
const formTitle = $("formTitle");
const formSubtitle = $("formSubtitle");
const switchDescription = $("switchDescription");
const switchMode = $("switchMode");
const submitBtn = $("submitBtn");
const forgotBtn = $("forgotBtn");
const authMessage = $("authMessage");
const logoutBtn = $("logoutBtn");

const profileForm = $("profileForm");
const profileUsername = $("profileUsername");
const profileBio = $("profileBio");
const profileCountry = $("profileCountry");
const profileName = $("profileName");
const profileEmail = $("profileEmail");
const profileMessage = $("profileMessage");
const avatar = $("avatar");

const postForm = $("postForm");
const postText = $("postText");
const postBtn = $("postBtn");
const postMessage = $("postMessage");
const feed = $("feed");

let isLoginMode = false;
let currentUser = null;
let currentProfile = {};
let feedUnsubscribe = null;

// MESSAGE
function showMessage(element, message, type = "info") {
element.textContent = message;
element.style.color =
type === "error" ? "#ff8585" :
type === "success" ? "#49d9a0" :
"#9baac2";
}

// USERNAME
function getUsername() {
return currentProfile.username ||
currentUser?.displayName ||
"NOVA User";
}

// LOAD PROFILE
async function loadUserProfile(user) {
const userRef = doc(db, "users", user.uid);
const snapshot = await getDoc(userRef);

if (snapshot.exists()) {
currentProfile = snapshot.data();
} else {
currentProfile = {
uid: user.uid,
username: user.displayName || "NOVA User",
bio: "",
country: "",
createdAt: serverTimestamp()
};

await setDoc(userRef, currentProfile);

}

displayProfile();
}

// DISPLAY PROFILE
function displayProfile() {
const username = getUsername();

profileName.textContent = username;
profileEmail.textContent = currentUser.email || "";
profileUsername.value = username;
profileBio.value = currentProfile.bio || "";
profileCountry.value = currentProfile.country || "";

avatar.textContent = username.charAt(0).toUpperCase() || "N";
}

// AUTH MODE
switchMode.addEventListener("click", () => {
isLoginMode = !isLoginMode;
authForm.reset();
showMessage(authMessage, "");

if (isLoginMode) {
formTitle.textContent = "Welcome back";
formSubtitle.textContent = "Log in to your NOVA account.";
nameGroup.hidden = true;
displayNameInput.required = false;
submitBtn.textContent = "Log In";
switchDescription.textContent = "New to NOVA?";
switchMode.textContent = "Create account";
forgotBtn.hidden = false;
} else {
formTitle.textContent = "Create your account";
formSubtitle.textContent = "Join the NOVA community.";
nameGroup.hidden = false;
displayNameInput.required = true;
submitBtn.textContent = "Create Account";
switchDescription.textContent = "Already registered?";
switchMode.textContent = "Log in";
forgotBtn.hidden = true;
}
});

forgotBtn.hidden = true;

// REGISTER AND LOGIN
authForm.addEventListener("submit", async event => {
event.preventDefault();

const email = emailInput.value.trim();
const password = passwordInput.value;
const username = displayNameInput.value.trim();

if (!isLoginMode && username.length < 3) {
showMessage(authMessage, "Username must have at least 3 characters.", "error");
return;
}

submitBtn.disabled = true;
submitBtn.textContent = "Please wait...";

try {
if (isLoginMode) {
await signInWithEmailAndPassword(auth, email, password);
} else {
const result = await createUserWithEmailAndPassword(
auth, email, password
);

await updateProfile(result.user, {  
    displayName: username  
  });  

  currentUser = result.user;  

  currentProfile = {  
    uid: result.user.uid,  
    username,  
    bio: "",  
    country: "",  
    createdAt: serverTimestamp()  
  };  

  await setDoc(  
    doc(db, "users", result.user.uid),  
    currentProfile  
  );  
}

} catch (error) {
console.error(error);

const errors = {  
  "auth/email-already-in-use": "Email already registered.",  
  "auth/invalid-email": "Invalid email address.",  
  "auth/weak-password": "Choose a stronger password.",  
  "auth/invalid-credential": "Incorrect email or password.",  
  "auth/network-request-failed": "Check your internet connection."  
};  

showMessage(  
  authMessage,  
  errors[error.code] || error.message,  
  "error"  
);

} finally {
submitBtn.disabled = false;
submitBtn.textContent = isLoginMode ? "Log In" : "Create Account";
}
});

// FORGOT PASSWORD
forgotBtn.addEventListener("click", async () => {
const email = emailInput.value.trim();

if (!email) {
showMessage(authMessage, "Enter your email first.", "error");
return;
}

try {
await sendPasswordResetEmail(auth, email);
showMessage(authMessage, "Reset email sent!", "success");
} catch (error) {
showMessage(authMessage, error.message, "error");
}
});

// SAVE PROFILE
profileForm.addEventListener("submit", async event => {
event.preventDefault();

if (!currentUser) return;

const username = profileUsername.value.trim();
const bio = profileBio.value.trim();
const country = profileCountry.value.trim();

if (username.length < 3) {
showMessage(profileMessage, "Username must have at least 3 characters.", "error");
return;
}

try {
await setDoc(doc(db, "users", currentUser.uid), {
uid: currentUser.uid,
username,
bio,
country
}, { merge: true });

await updateProfile(currentUser, {  
  displayName: username  
});  

currentProfile = {  
  ...currentProfile,  
  uid: currentUser.uid,  
  username,  
  bio,  
  country  
};  

displayProfile();  

showMessage(profileMessage, "Profile updated successfully!", "success");

} catch (error) {
showMessage(profileMessage, error.message, "error");
}
});

// CREATE POST
postForm.addEventListener("submit", async event => {
event.preventDefault();

if (!currentUser) return;

const text = postText.value.trim();

if (!text) return;

postBtn.disabled = true;
postBtn.textContent = "Publishing...";

try {
await addDoc(collection(db, "posts"), {
uid: currentUser.uid,
username: getUsername(),
text,
createdAt: serverTimestamp()
});

postForm.reset();  
showMessage(postMessage, "Your post is live on NOVA!", "success");

} catch (error) {
showMessage(postMessage, error.message, "error");
} finally {
postBtn.disabled = false;
postBtn.textContent = "Publish Post";
}
});

// CREATE ELEMENT
function makeElement(tag, className, text = "") {
const element = document.createElement(tag);
element.className = className;
element.textContent = text;
return element;
}

// DATE
function formatDate(timestamp) {
if (!timestamp?.toDate) return "Just now";
return timestamp.toDate().toLocaleString();
}

// RENDER POST
async function renderPost(postDocument) {
const post = postDocument.data();
const postId = postDocument.id;

const card = makeElement("article", "post-card");
const author = makeElement("div", "post-author");

const authorAvatar = makeElement(
"div",
"small-avatar",
(post.username || "N").charAt(0).toUpperCase()
);

const authorDetails = makeElement("div", "author-details");

authorDetails.append(
makeElement("strong", "", post.username || "NOVA User"),
makeElement("p", "", formatDate(post.createdAt))
);

author.append(authorAvatar, authorDetails);

const content = makeElement(
"div", "post-content", post.text || ""
);

const actions = makeElement("div", "post-actions");
const likeBtn = makeElement("button", "action-btn", "♡ Like");
const commentBtn = makeElement("button", "action-btn", "💬 Comments");

actions.append(likeBtn, commentBtn);

let deleteBtn = null;

if (post.uid === currentUser.uid) {
deleteBtn = makeElement("button", "action-btn delete-btn", "Delete");
actions.append(deleteBtn);
}

const commentArea = makeElement("div", "comment-area");
commentArea.hidden = true;

card.append(author, content, actions, commentArea);

// LIKE
const likesRef = collection(db, "posts", postId, "likes");

try {
const likesSnapshot = await getDocs(likesRef);

const liked = likesSnapshot.docs.some(  
  item => item.id === currentUser.uid  
);  

likeBtn.classList.toggle("liked", liked);  
likeBtn.textContent = liked  
  ? `♥ Liked (${likesSnapshot.size})`  
  : `♡ Like (${likesSnapshot.size})`;

} catch (error) {
console.error(error);
}

likeBtn.addEventListener("click", async () => {
likeBtn.disabled = true;

try {  
  const likeRef = doc(  
    db, "posts", postId, "likes", currentUser.uid  
  );  

  const snapshot = await getDoc(likeRef);  

  if (snapshot.exists()) {  
    await deleteDoc(likeRef);  
  } else {  
    await setDoc(likeRef, {  
      uid: currentUser.uid,  
      createdAt: serverTimestamp()  
    });  
  }  

  const updated = await getDocs(likesRef);  

  const nowLiked = updated.docs.some(  
    item => item.id === currentUser.uid  
  );  

  likeBtn.classList.toggle("liked", nowLiked);  
  likeBtn.textContent = nowLiked  
    ? `♥ Liked (${updated.size})`  
    : `♡ Like (${updated.size})`;  

} catch (error) {  
  alert("Like failed: " + error.message);  
} finally {  
  likeBtn.disabled = false;  
}

});

// DELETE
if (deleteBtn) {
deleteBtn.addEventListener("click", async () => {
if (!confirm("Delete this post?")) return;

try {  
    await deleteDoc(doc(db, "posts", postId));  
  } catch (error) {  
    alert(error.message);  
  }  
});

}

// COMMENTS
commentBtn.addEventListener("click", async () => {
commentArea.hidden = !commentArea.hidden;

if (!commentArea.hidden && !commentArea.dataset.loaded) {  
  await loadComments(postId, commentArea);  
  commentArea.dataset.loaded = "true";  
}

});

return card;
}

// LOAD COMMENTS
async function loadComments(postId, area) {
area.replaceChildren();

const commentsList = makeElement("div", "comments-list");
const commentForm = makeElement("form", "comment-form");

const commentInput = document.createElement("input");
commentInput.type = "text";
commentInput.placeholder = "Write a comment...";
commentInput.maxLength = 1000;
commentInput.required = true;

const sendBtn = makeElement("button", "", "Send");
sendBtn.type = "submit";

commentForm.append(commentInput, sendBtn);
area.append(commentsList, commentForm);

try {
const commentsQuery = query(
collection(db, "posts", postId, "comments"),
orderBy("createdAt", "asc"),
limit(50)
);

const snapshot = await getDocs(commentsQuery);  

if (snapshot.empty) {  
  commentsList.append(  
    makeElement("p", "muted", "No comments yet.")  
  );  
} else {  
  snapshot.forEach(item => {  
    const data = item.data();  
    const comment = makeElement("div", "comment-item");  

    comment.append(  
      makeElement("strong", "", data.username || "NOVA User"),  
      document.createTextNode(data.text || "")  
    );  

    commentsList.append(comment);  
  });  
}

} catch (error) {
console.error(error);
commentsList.append(
makeElement("p", "message", "Could not load comments.")
);
}

commentForm.addEventListener("submit", async event => {
event.preventDefault();

const text = commentInput.value.trim();  
if (!text) return;  

sendBtn.disabled = true;  

try {  
  await addDoc(  
    collection(db, "posts", postId, "comments"),  
    {  
      uid: currentUser.uid,  
      username: getUsername(),  
      text,  
      createdAt: serverTimestamp()  
    }  
  );  

  await loadComments(postId, area);  
  area.dataset.loaded = "true";  

} catch (error) {  
  alert("Comment failed: " + error.message);  
} finally {  
  sendBtn.disabled = false;  
}

});
}

// GLOBAL FEED
function startFeed() {
if (feedUnsubscribe) {
feedUnsubscribe();
}

feed.replaceChildren(
makeElement("div", "loading", "Loading NOVA posts...")
);

const postsQuery = query(
collection(db, "posts"),
orderBy("createdAt", "desc"),
limit(50)
);

feedUnsubscribe = onSnapshot(
postsQuery,
async snapshot => {
feed.replaceChildren();

if (snapshot.empty) {  
    feed.append(  
      makeElement(  
        "div",  
        "empty-feed",  
        "🌍 No posts yet. Be the first!"  
      )  
    );  
    return;  
  }  

  for (const postDocument of snapshot.docs) {  
    try {  
      const element = await renderPost(postDocument);  
      feed.append(element);  
    } catch (error) {  
      console.error(error);  
    }  
  }  
},  
error => {  
  console.error("Feed error:", error);  

  feed.replaceChildren(  
    makeElement(  
      "div",  
      "empty-feed",  
      "Unable to load posts: " + error.message  
    )  
  );  
}

);
}

// AUTH STATE
onAuthStateChanged(auth, async user => {
currentUser = user;

if (user) {
authSection.hidden = true;
appSection.hidden = false;
logoutBtn.hidden = false;

try {  
  await loadUserProfile(user);  
  startFeed();  
} catch (error) {  
  console.error(error);  

  feed.replaceChildren(  
    makeElement("div", "empty-feed", error.message)  
  );  
}

} else {
if (feedUnsubscribe) {
feedUnsubscribe();
feedUnsubscribe = null;
}

authSection.hidden = false;  
appSection.hidden = true;  
logoutBtn.hidden = true;

}
});

// LOGOUT
logoutBtn.addEventListener("click", async () => {
try {
await signOut(auth);
authForm.reset();
showMessage(authMessage, "Logged out successfully.", "success");
} catch (error) {
alert(error.message);
}
});

console.log("NOVA initialized successfully.");
