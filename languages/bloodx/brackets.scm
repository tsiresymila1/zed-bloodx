("(" @open ")" @close)
("[" @open "]" @close)
("{" @open "}" @close)
(element name: (tag_name) @open (closing_tag name: (tag_name) @close))
