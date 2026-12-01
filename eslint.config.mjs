import withNuxt from './.nuxt/eslint.config.mjs';

/**
 * Correctness-only linting — NO style/formatting enforcement.
 *
 * Deliberate decision: style is left to each author's IDE so lint never
 * blocks or nags over formatting. The linter only reports actual problems
 * (unused variables, shadowing, broken SFC structure). Do not add stylistic
 * rules here without team agreement.
 */
export default withNuxt({
  rules: {
    // Template-first SFC order is a hard project rule (see CLAUDE.md)
    'vue/block-order': ['error', {order: ['template', 'script', 'style']}],
    // Content JSON renders trusted CMS rich text via v-html by design
    'vue/no-v-html': 'off',
    // Header, Footer, Error404 are established single-word component names
    'vue/multi-word-component-names': 'off',
    // Underscore prefix marks intentionally unused vars/args in plain JS too
    'no-unused-vars': ['error', {argsIgnorePattern: '^_', varsIgnorePattern: '^_'}],
    // Formatting rules from the vue preset — off: style is not enforced
    'vue/max-attributes-per-line': 'off',
    'vue/singleline-html-element-content-newline': 'off',
    'vue/multiline-html-element-content-newline': 'off',
    'vue/first-attribute-linebreak': 'off',
    'vue/html-closing-bracket-newline': 'off',
    'vue/html-closing-bracket-spacing': 'off',
    'vue/html-self-closing': 'off',
    'vue/html-indent': 'off',
    'vue/attributes-order': 'off',
    'vue/object-curly-spacing': 'off',
    'vue/attribute-hyphenation': 'off',
    'vue/require-default-prop': 'off',
  },
});
