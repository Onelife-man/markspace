// eslint-disable-next-line @softarc/sheriff/encapsulation
import "./polyfill.js";

console.log("Background script is running");

browser.runtime.onInstalled.addListener(() => {
  console.log("Extension installed");
});

browser.bookmarks.getTree().then(tree => {
  console.log(tree);
});
