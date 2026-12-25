import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    'vue/singleline-html-element-content-newline': 'off',
    'vue/max-attributes-per-line': 'off',
    'vue/html-self-closing': 'off',
    'vue/multi-word-component-names': 'off',
    '@stylistic/max-statements-per-line': 'off',
    '@stylistic/arrow-parens': 'off',
    '@stylistic/member-delimiter-style': 'off',
    '@stylistic/brace-style': 'off',
    '@stylistic/operator-linebreak': 'off',
  },
})
