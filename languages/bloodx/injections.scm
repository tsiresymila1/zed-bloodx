((element name: (tag_name) @_tag (raw_text) @injection.content)
  (#eq? @_tag "script")
  (#set! injection.language "javascript"))

((element name: (tag_name) @_tag (raw_text) @injection.content)
  (#eq? @_tag "style")
  (#set! injection.language "css"))
