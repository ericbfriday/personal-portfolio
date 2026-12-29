const express = require('express');
const path = require('path');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 40499;
app.use(express.static('/public'));
const https = require('https');
const username = process.env.USER_NAME;
const oauthToken = process.env.GIT_TOKEN;

app.use(express.static('public'));

// Calls the GitHub API and passes the body on, or a 500 if anything goes wrong.
function sendFromGithub(options, res) {
  https.get(options, function (response) {
    let body = '';
    response.setEncoding('utf8');
    response.on('data', function (chunk) {
      body += chunk;
    });
    response.on('error', function () {
      res.sendStatus(500);
    });
    response.on('end', function () {
      if (response.statusCode == 200) {
        res.send(body);
      } else {
        res.sendStatus(500);
      }
    });
  }).on('error', function () {
    res.sendStatus(500);
  });
}

const user_options = {
  hostname: 'api.github.com',
  path: '/users/' + username,
  headers: {
    'User-Agent': 'request',
    'Authorization': 'token ' + oauthToken
  }
};

app.get('/github/user', function (req, res) {
  sendFromGithub(user_options, res);
});

const repo_options = {
  hostname: 'api.github.com',
  path: '/users/' + username + '/repos',
  headers: {
    'User-Agent': 'request',
    'Authorization': 'token ' + oauthToken
  }
};

app.get('/github/repos', function (req, res) {
  sendFromGithub(repo_options, res);
});

app.listen(port, function () {
  console.log('localhost running on port', port);
});