/**
 * `.bloodx`: Blood in which an HTML element is an expression. https://veinjs.vercel.app/markup
 *
 * blood.js is Blood's own grammar, unchanged. This adds the markup, `"use client"` and handlers such
 * as `e => f(e)`. src/scanner.c decides where `<` opens an element instead of comparing.
 */
const blood = require('./blood.js');

module.exports = grammar(blood, {
  name: 'bloodx',

  // In this order in src/scanner.c, after Blood's own.
  externals: ($, theirs) => theirs.concat([$._tag_open, $._close_open, $.raw_text]),

  conflicts: ($, theirs) => theirs.concat([
    [$.arrow_function, $._ident],
    [$.arrow_parameters, $._ident],
    [$.statement, $.return_expr],
  ]),

  rules: {
    source_file: ($, theirs) => seq(optional(seq($.directive, optional(';'))), theirs),

    directive: _ => token(prec(1, /"use client"/)),

    primary: ($, theirs) => choice(theirs, $.element),

    // ── Markup ──
    element: $ => choice(
      seq($._tag_open, field('name', $.tag_name), repeat($._attribute), '/>'),
      seq($._tag_open, field('name', $.tag_name), repeat($._attribute), '>', repeat($._child), $.closing_tag),
      // <br>, <img ..> and the like are closed by nothing.
      prec.dynamic(1, seq($._tag_open, field('name', alias($.void_name, $.tag_name)), repeat($._attribute), choice('>', '/>'))),
      seq($._tag_open, field('name', alias($.raw_name, $.tag_name)), repeat($._attribute), '>', optional($.raw_text), $.closing_tag),
      // <>..</>
      seq($._tag_open, '>', repeat($._child), $._close_open, '>'),
    ),

    closing_tag: $ => seq($._close_open, field('name', $.tag_name), '>'),

    tag_name: _ => token(/[A-Za-z][A-Za-z0-9_.:\-]*/),
    void_name: _ => token(prec(1, choice('area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'))),
    raw_name: _ => token(prec(1, choice('script', 'style'))),

    _child: $ => choice($.element, $.text, $.html_comment, $.markup_comment, alias($.block, $.markup_value)),

    text: _ => token(prec(-1, /[^<{}\s]([^<{}\n]*[^<{}\s])?/)),
    html_comment: _ => token(/<!--([^-]|-[^-]|--[^>])*-->/),
    markup_comment: _ => token(prec(2, /\{\s*\/\*([^*]|\*+[^*/])*\*+\/\s*\}/)),

    _attribute: $ => choice($.attribute_pair, $.spread_attribute, $.markup_comment),
    attribute_pair: $ => seq(field('name', $.attribute_name), optional(seq('=', field('value', choice($.attribute_string, $.attribute_value))))),
    attribute_name: _ => token(/[A-Za-z_:@][A-Za-z0-9_:.@\-]*/),
    attribute_string: _ => token(choice(/"[^"]*"/, /'[^']*'/)),
    attribute_value: $ => choice(seq('{', $.arrow_function, '}'), alias($.block, $.markup_value)),
    spread_attribute: $ => seq('{', token(choice('...', '..')), $._expr, '}'),

    // ── Handlers ──
    arrow_function: $ => prec.dynamic(2, seq(choice(field('parameter', $.identifier), $.arrow_parameters), '=>', $._expr)),
    arrow_parameters: $ => seq('(', repeat(seq($.identifier, optional(','))), ')'),
    argument: ($, theirs) => choice(theirs, $.arrow_function),
    // `return () => ..` cleans up after an effect.
    statement: ($, theirs) => choice(theirs, seq('return', $.arrow_function)),
  },
});
