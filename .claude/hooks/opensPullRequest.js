const PULL_REQUEST_COMMAND = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*gh\s+pr\s+(?:create|new)\b/;
const API_COMMANDS = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*gh\s+api\b((?:\\\n|[^;&|\n])*)/g;
const PULLS_PATH = /\/pulls["']?(?=[\s)]|$)/;
const WRITE_OPTION =
  /\s(?:(?:-X|--method)[\s=]*["']?POST\b|-[fF]|--(?:raw-)?field\b|--input\b)/;
const READ_METHOD = /\s(?:-X|--method)[\s=]*["']?GET\b/;

const createsThroughApi = (options) =>
  PULLS_PATH.test(options) && WRITE_OPTION.test(options) && !READ_METHOD.test(options);

export const opensPullRequest = (command) =>
  PULL_REQUEST_COMMAND.test(command) ||
  [...command.matchAll(API_COMMANDS)].some(([, options]) => createsThroughApi(options));
