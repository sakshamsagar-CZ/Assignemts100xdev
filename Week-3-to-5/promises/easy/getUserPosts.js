function getUserPosts(userId) {
  return Promise.resolve().then(() => global.fetchUser(userId)).then(user => global.fetchPosts(user.id)).catch(error => { console.error(error); });
}
module.exports = getUserPosts;
