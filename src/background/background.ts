console.log("Background script is running");

chrome.bookmarks.getTree(root => {
  console.log(root);
});
