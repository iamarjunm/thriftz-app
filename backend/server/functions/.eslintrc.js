module.exports = {
  env: {
    node: true,
    commonjs: true,
    es2021: true,
  },
  extends: "eslint:recommended",
  rules: {
    "no-unused-vars": "off",
    "no-undef": "off",
    "quotes": ["error", "double", { allowTemplateLiterals: true }],
  },
};
