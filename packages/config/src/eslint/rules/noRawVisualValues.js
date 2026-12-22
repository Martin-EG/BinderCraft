const STYLE_ROOTS = new Set(['styled', 'css', 'keyframes', 'createGlobalStyle']);

const RAW_VALUE_PATTERN =
  /#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|lab|lch)a?\(|(?<![\w.-])-?(?:\d*\.)?\d+(?:px|rem|em|pt|mm|vh|vw|ms|s)\b/i;

const getRootName = (node) => {
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression') return getRootName(node.object);
  if (node.type === 'CallExpression') return getRootName(node.callee);
  return null;
};

export const noRawVisualValues = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      rawValue: 'Raw visual value "{{value}}". Use a design token from the shared theme.',
    },
  },
  create(context) {
    const reportRawValue = (node, text) => {
      const match = RAW_VALUE_PATTERN.exec(text);
      if (match)
        context.report({ node, messageId: 'rawValue', data: { value: match[0] } });
    };

    return {
      TaggedTemplateExpression(node) {
        if (!STYLE_ROOTS.has(getRootName(node.tag))) return;
        node.quasi.quasis.forEach((quasi) => reportRawValue(quasi, quasi.value.raw));
      },
      'JSXAttribute[name.name="style"] Literal'(node) {
        reportRawValue(node, String(node.value));
      },
    };
  },
};
