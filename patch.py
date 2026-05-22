import sys
with open('src/views/MessagesView.vue', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    '<input type="file" ref="fileInputRef" @change="handleFileSelect" accept="image/*,video/mp4" style="display: none;" />\n            <button class="attach-btn" @click="$refs.fileInputRef.click()">📎</button>\n', 
    ''
)
content = content.replace('padding: 1.25rem 2rem;', 'padding: 0.75rem 1rem;')
content = content.replace('.attach-btn, .emoji-btn', '.emoji-btn')
content = content.replace('width: 44px;\n  height: 44px;', 'width: 36px;\n  height: 36px;')
content = content.replace('.attach-btn:hover, .emoji-btn:hover', '.emoji-btn:hover')
content = content.replace('width: 48px;\n  height: 48px;', 'width: 38px;\n  height: 38px;')
content = content.replace('width: 24px;\n  height: 24px;\n  margin-left: 2px;', 'width: 20px;\n  height: 20px;\n  margin-left: 2px;')

with open('src/views/MessagesView.vue', 'w', encoding='utf-8') as f:
    f.write(content)
