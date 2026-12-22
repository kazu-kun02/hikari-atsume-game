var LEADERBOARD_SHEET_NAME = "ランキング";
var LEADERBOARD_HEADERS = ["player_id", "nickname", "score", "created_at"];
var MAX_SCORE_DIGITS = 400;

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index");
}

function setupLeaderboard() {
  var properties = PropertiesService.getScriptProperties();
  var spreadsheetId = properties.getProperty("LEADERBOARD_SPREADSHEET_ID");
  var spreadsheet = spreadsheetId
    ? SpreadsheetApp.openById(spreadsheetId)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!spreadsheet) {
    spreadsheet = SpreadsheetApp.create("ひかりあつめランキング");
  }
  properties.setProperty("LEADERBOARD_SPREADSHEET_ID", spreadsheet.getId());
  getLeaderboardSheet_(spreadsheet);

  var url = spreadsheet.getUrl();
  Logger.log("ランキング用スプレッドシート: " + url);
  return url;
}

function getLeaderboard() {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return publicEntries_(getSortedEntries_(), 100);
  } finally {
    lock.releaseLock();
  }
}

function submitScore(playerId, nickname, score) {
  playerId = String(playerId || "");
  nickname = String(nickname || "").trim();
  score = normalizeScore_(score);

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(playerId)) {
    throw new Error("プレイヤーIDが正しくありません。ゲームを再読み込みしてね。");
  }
  if (!nickname || Array.from(nickname).length > 20 || /[\u0000-\u001f\u007f]/.test(nickname)) {
    throw new Error("名前は1〜20文字で入力してください。");
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = getLeaderboardSheet_();
    var values = sheet.getDataRange().getValues();
    var targetRow = 0;
    var createdAt = new Date();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === playerId) {
        targetRow = i + 1;
        createdAt = values[i][3] instanceof Date ? values[i][3] : createdAt;
        break;
      }
    }

    var row = [playerId, nickname, score, createdAt];
    var targetRange;
    if (targetRow) {
      targetRange = sheet.getRange(targetRow, 1, 1, LEADERBOARD_HEADERS.length);
    } else {
      targetRow = sheet.getLastRow() + 1;
      targetRange = sheet.getRange(targetRow, 1, 1, LEADERBOARD_HEADERS.length);
    }
    sheet.getRange(targetRow, 1, 1, 3).setNumberFormat("@");
    targetRange.setValues([row]);

    var entries = getSortedEntries_();
    var place = 1;
    for (var j = 0; j < entries.length; j++) {
      if (compareScores_(entries[j].score, score) > 0) place++;
    }
    return {
      place: place,
      rows: publicEntries_(entries, 100)
    };
  } finally {
    lock.releaseLock();
  }
}

function getLeaderboardSheet_() {
  var spreadsheet = getLeaderboardSpreadsheet_();
  return getOrCreateLeaderboardSheet_(spreadsheet);
}

function getLeaderboardSpreadsheet_() {
  var spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty("LEADERBOARD_SPREADSHEET_ID");
  if (spreadsheetId) {
    try {
      return SpreadsheetApp.openById(spreadsheetId);
    } catch (error) {
      throw new Error("ランキング用スプレッドシートを開けません。setupLeaderboard()を再実行してください。");
    }
  }

  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("最初にApps ScriptエディタからsetupLeaderboard()を実行してください。");
  }
  return spreadsheet;
}

function getOrCreateLeaderboardSheet_(spreadsheet) {
  var sheet = spreadsheet.getSheetByName(LEADERBOARD_SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(LEADERBOARD_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange("A:C").setNumberFormat("@");
    sheet.getRange(1, 1, 1, LEADERBOARD_HEADERS.length).setValues([LEADERBOARD_HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getSortedEntries_() {
  var sheet = getLeaderboardSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  return sheet.getRange(2, 1, lastRow - 1, LEADERBOARD_HEADERS.length)
    .getValues()
    .filter(function (row) {
      return row[0] && row[1] !== "" && row[2] !== "";
    })
    .map(function (row) {
      return {
        playerId: String(row[0]),
        nickname: String(row[1]),
        score: normalizeScore_(row[2]),
        createdAt: row[3] instanceof Date ? row[3].getTime() : 0
      };
    })
    .sort(function (a, b) {
      var scoreOrder = compareScores_(b.score, a.score);
      return scoreOrder || a.createdAt - b.createdAt;
    });
}

function normalizeScore_(value) {
  var score = String(value == null ? "" : value);
  if (!/^\d+$/.test(score) || score.length > MAX_SCORE_DIGITS) {
    throw new Error("点数が正しくありません。");
  }
  return score.replace(/^0+(?=\d)/, "");
}

function compareScores_(a, b) {
  if (a.length !== b.length) return a.length > b.length ? 1 : -1;
  return a === b ? 0 : a > b ? 1 : -1;
}

function publicEntries_(entries, limit) {
  var previousScore = null;
  var place = 0;
  return entries.slice(0, limit).map(function (entry, index) {
    if (index === 0 || compareScores_(entry.score, previousScore) !== 0) place = index + 1;
    previousScore = entry.score;
    return {
      nickname: entry.nickname,
      score: entry.score,
      place: place
    };
  });
}
