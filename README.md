# 🎮 Trini Auto Chess

A mobile-first Auto Chess game built with pure HTML, CSS, and JavaScript. Features clean, modern aesthetics using CSS animations instead of sprites, optimized for touch interactions.

## 🎯 Features

- **Mobile-First Design**: Optimized for touch interactions and thumb-friendly UI
- **8x8 Strategic Board**: Classic chess-inspired grid with drag-and-drop unit placement
- **CSS-Based Visuals**: No sprites needed - all animations done with modern CSS
- **Auto Battle System**: Strategic turn-based combat with abilities and effects
- **Shop System**: Buy, sell, and reroll units with gold management
- **Visual Effects**: Damage numbers, attack lines, and ability animations
- **Responsive Design**: Works on mobile, tablet, and desktop

## 📁 Project Structure

```
trini-autochess/
├── index.html              # Main game entry point
├── css/
│   ├── styles.css          # Core board and game styling
│   └── ui-components.css   # UI elements (health bars, shop, buttons)
├── js/
│   ├── main.js             # Game initialization and rendering
│   ├── game-state.js       # Game logic and unit database
│   └── networking.js       # Future multiplayer support
└── assets/
    ├── icons/              # Future: Custom SVG icons
    ├── textures/           # Future: Background textures
    └── fonts/              # Future: Custom fonts
```

## 🎨 Asset Sources

All visual assets are sourced from free, royalty-free resources:

### **Icons**
- **Material Symbols**: https://fonts.google.com/icons (Primary UI icons)
- **Font Awesome 6.5.1**: https://fontawesome.com (Gaming icons)
- **Game-Icons.net**: https://game-icons.net (4000+ game-specific icons, CC BY 3.0)

### **Background Patterns**
- **Hero Patterns**: https://heropatterns.com (Customizable SVG patterns)
- **CSS3 Patterns**: https://lea.verou.me/css3patterns (Pure CSS patterns)
- **Subtle Patterns**: https://subtlepatterns.com (Tileable textures)

### **Fonts**
- **Inter**: https://fonts.google.com/specimen/Inter (Primary UI font)
- **Roboto Mono**: https://fonts.google.com/specimen/Roboto+Mono (Stats/damage numbers)

### **CSS Animation Resources**
- **Animate.css**: https://animate.style (Ready-made keyframe animations)
- **Animista**: https://animista.net (Custom CSS animation generator)

## 🚀 Getting Started

### **Installation**

1. **Clone or download this repository**
   ```bash
   cd "c:\Users\Mayr\Desktop\Auto chess"
   ```

2. **Open `index.html` in a web browser**
   - Double-click `index.html`, or
   - Use a local server (recommended):
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Node.js (if you have http-server installed)
     npx http-server
     ```

3. **Access the game**
   - Local file: `file:///path/to/index.html`
   - Local server: `http://localhost:8000`

### **No Build Process Required**
This game uses vanilla HTML/CSS/JS with no dependencies or build tools. Just open and play!

## 🎮 How to Play

### **Lobby Phase (Shop Screen)**
1. **Buy Units**: Click or drag units from the shop to your board
2. **Place Units**: Strategically position units on the 8x8 grid
3. **Manage Gold**: Earn gold from battles to buy stronger units
4. **Reroll Shop**: Spend 2 gold to refresh available units
5. **Start Battle**: Click "Start Battle" when ready

### **Battle Phase**
- Watch your units automatically battle the opponent
- Units attack based on speed stat
- Abilities activate after cooldown periods
- Battle ends when all units on one side are defeated

### **Result Phase**
- **Victory**: Earn gold and advance to next round
- **Defeat**: Lose health based on opponent's remaining units
- Game Over when health reaches 0

## 🎯 Unit Types

- **Fire** 🔥: High attack, offensive abilities
- **Water** 💧: Balanced stats, defensive capabilities
- **Grass** 🌿: High HP, area effects
- **Electric** ⚡: High speed, chain attacks
- **Psychic** 🔮: Magic damage, ability-focused

## 🎨 Customization

### **Adding New Units**
Edit `js/game-state.js` and add to `UNIT_DATABASE`:

```javascript
newUnit: {
    id: 'newUnit',
    name: 'Unit Name',
    type: 'fire', // fire, water, grass, electric, psychic
    tier: 'rare', // common, uncommon, rare, epic, legendary
    cost: 2,
    icon: '🔥', // Any emoji or icon
    stats: {
        hp: 150,
        attack: 60,
        defense: 40,
        speed: 70
    },
    ability: {
        name: 'Ability Name',
        damage: 80,
        type: 'magic', // physical or magic
        cooldown: 3
    }
}
```

### **Changing Colors**
Edit CSS variables in `css/styles.css`:

```css
:root {
    --color-bg-primary: #0f172a;
    --color-accent-yellow: #fbbf24;
    --color-accent-teal: #14b8a6;
    /* ... */
}
```

## 📱 Mobile Optimization

- **Minimum touch target**: 44x44px (Apple HIG standard)
- **Thumb zones**: Critical actions placed in bottom corners
- **Safe area support**: Handles notched devices
- **No text selection**: Prevents accidental selections during gameplay
- **Touch-action optimization**: Prevents unwanted zoom/scroll

## 🔧 Technical Details

### **Technologies Used**
- HTML5 (Semantic structure)
- CSS3 (Grid, Flexbox, Animations, Custom Properties)
- Vanilla JavaScript (ES6+)
- No frameworks or libraries required

### **Browser Support**
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

### **Performance**
- CSS animations use `transform` and `opacity` for 60fps
- Hardware acceleration via `will-change` and `translateZ(0)`
- Minimal DOM manipulation
- Efficient event delegation

## 🎯 Future Enhancements

- [ ] **Multiplayer**: WebSocket-based PvP battles
- [ ] **Unit Synergies**: Bonuses for type combinations
- [ ] **Item System**: Equipable items for units
- [ ] **Ranking System**: Ladder and matchmaking
- [ ] **Sound Effects**: Audio feedback for actions
- [ ] **More Units**: Expand to 50+ unique units
- [ ] **Mobile App**: PWA or native wrapper
- [ ] **Save System**: LocalStorage progress saving

## 📜 License

This project is open source and available for educational purposes.

### **Asset Licenses**
- Material Symbols: Apache License 2.0
- Font Awesome: Font Awesome Free License
- Game-Icons.net: CC BY 3.0
- Google Fonts: Open Font License

## 🙏 Credits

**Design Inspiration**: Dota Auto Chess, Teamfight Tactics, Pokémon

**Asset Sources**:
- Icons: Material Design, Font Awesome, Game-Icons.net
- Fonts: Google Fonts
- Patterns: Hero Patterns, CSS3 Patterns

## 🐛 Known Issues

- Battle AI is basic (random targeting)
- No unit merging/upgrading system yet
- Mobile landscape mode needs optimization
- No sound effects implemented

## 📞 Support

For issues or suggestions, please refer to the documentation in the code comments.

---

**Built with ❤️ using modern web technologies**

**No sprites. No frameworks. Just clean code and CSS magic.** ✨
