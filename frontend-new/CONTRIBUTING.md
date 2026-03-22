# Contributing Guide

Welcome to the CodeOptima frontend development team! This guide will help you contribute effectively to the project.

## 🤝 Code of Conduct

- Be respectful and inclusive
- Communicate clearly and constructively
- Focus on the code, not the person
- Help others learn and grow
- Report issues responsibly

## 📋 Before You Start

1. **Read the documentation**
   - README.md - Project overview
   - STRUCTURE.md - Project layout
   - QUICKSTART.md - Setup instructions

2. **Set up development environment**
   ```bash
   npm install
   npm run dev
   ```

3. **Understand the architecture**
   - Review component structure
   - Understand data flow
   - Check styling patterns

## 🎯 How to Contribute

### 1. Report Issues

**Found a bug?**
1. Check if it's already reported
2. Create detailed issue description
3. Include steps to reproduce
4. Provide screenshots/videos if helpful

**Suggest a feature?**
1. Check if it's already requested
2. Provide clear description
3. Explain the use case
4. Suggest implementation approach

### 2. Improve Documentation

Documentation is critical! You can:
- Fix typos and grammatical errors
- Clarify confusing sections
- Add missing examples
- Update outdated information
- Add new guides

**Documentation files:**
- README.md - Project overview
- QUICKSTART.md - Quick start guide
- STRUCTURE.md - Project architecture
- IMPLEMENTATION_GUIDE.md - Development guide
- API_DOCUMENTATION.md - API reference

### 3. Contribute Code

#### Creating a Feature Branch

```bash
git checkout -b feature/description-of-feature
# or for bug fixes:
git checkout -b bugfix/description-of-fix
```

#### Code Style Guidelines

**Component Structure**
```javascript
// Imports at top
import { useState, useEffect } from 'react'
import './Component.css'

// Component with props documented
/**
 * ComponentName
 * @description Brief description
 * @param {type} paramName - Description
 * @returns {JSX.Element}
 */
const ComponentName = ({ propName }) => {
  // State management
  const [state, setState] = useState(null)

  // Effects
  useEffect(() => {
    // Logic
  }, [])

  // Event handlers
  const handleEvent = () => {}

  // Render
  return (
    <div className="component">
      {/* JSX */}
    </div>
  )
}

export default ComponentName
```

**Naming Conventions**
- Components: `PascalCase` (Dashboard.jsx)
- Files: `PascalCase` (Header.jsx)
- Functions: `camelCase` (handleClick)
- Constants: `UPPER_SNAKE_CASE` (API_URL)
- Classes: `camelCase` (.btn-primary)

**CSS Guidelines**
```css
/* Use CSS variables */
color: var(--text-light);
background: var(--card-bg);

/* Mobile first */
@media (min-width: 768px) {
  /* Tablet and up */
}

@media (min-width: 1024px) {
  /* Desktop */
}

/* BEM-inspired naming */
.component { }
.component__element { }
.component--modifier { }
```

**Comments**
```javascript
// Use meaningful comments
// ❌ Not helpful: i++
// ✅ Better: Move to next item
i++

// Document complex logic
// Generate unique ID from timestamp + random string
const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Function comments
/**
 * Formats date to readable string
 * @param {Date} date - Date to format
 * @param {string} format - Format type
 * @returns {string} Formatted date
 */
```

### 4. Testing

Before submitting a pull request:

```bash
# Run linter
npm run lint

# Build to check for errors
npm run build

# Test in development
npm run dev
```

**Manual Testing Checklist**
- [ ] Feature works as intended
- [ ] No console errors or warnings
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Error states handled properly
- [ ] Loading states displayed correctly
- [ ] No broken links or missing assets
- [ ] Accessibility (keyboard navigation, screen readers)
- [ ] Browser compatibility (Chrome, Firefox, Safari, Edge)

### 5. Creating a Pull Request

**PR Title Format**
```
[TYPE] Description of changes

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation update
- style: Code style change
- refactor: Code refactoring
- perf: Performance improvement
- test: Test addition/modification
- chore: Build, dependencies, etc.
```

**PR Description Template**
```markdown
## Description
Brief description of what this PR does.

## Changes
- Change 1
- Change 2
- Change 3

## Related Issues
Fixes #(issue number)

## Testing
How to test these changes:
1. Step 1
2. Step 2

## Screenshots
If applicable, add screenshots or GIFs.

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No console errors/warnings
- [ ] Tested on multiple browsers
- [ ] Responsive design verified
```

## 📝 Documentation Standards

### For Code Comments
- Use clear, concise language
- Explain the "why" not the "what"
- Use proper grammar
- Update comments with code changes

### For Documentation Files
- Use clear headings with #, ##, ###
- Include examples where helpful
- Link to related sections
- Update table of contents
- Keep formatting consistent

### For Function Documentation
```javascript
/**
 * Description of what function does
 * 
 * @param {type} paramName - Description of parameter
 * @param {type} [optionalParam=default] - Optional parameter
 * @returns {type} Description of return value
 * 
 * @example
 * const result = myFunction(param1, param2)
 * // Returns: { ... }
 * 
 * @throws {Error} Description of when error is thrown
 */
```

## 🎨 Component Contribution

### Adding a New Component

1. **Create component file**
   ```javascript
   // src/components/MyComponent.jsx
   const MyComponent = ({ prop }) => {
     return <div>{prop}</div>
   }
   export default MyComponent
   ```

2. **Create styling file**
   ```css
   /* src/components/MyComponent.css */
   .my-component {
     /* Styles */
   }
   ```

3. **Document component**
   ```javascript
   /**
    * MyComponent
    * @description Brief description
    * @param {Object} props - Component props
    * @param {string} props.prop - Prop description
    * @returns {JSX.Element}
    */
   ```

4. **Add to appropriate index**
   - If in pages/, update App.jsx
   - If in components/, update parent component

### Adding a New Page

1. Create in `src/pages/PageName.jsx`
2. Create styles in `src/styles/page-name.css`
3. Update `src/App.jsx` routing
4. Add navigation in `src/components/Sidebar.jsx`
5. Document in README.md

### Adding a New Hook

1. Add to `src/hooks/useHooks.js`
2. Export from module
3. Document with JSDoc
4. Add usage example
5. Update STRUCTURE.md

### Adding a New Utility

1. Add to `src/utils/helpers.js`
2. Export from module
3. Document with JSDoc
4. Include examples
5. Add to module export

## 🐛 Bug Fix Process

1. **Create issue** with reproduction steps
2. **Create branch** from main
3. **Implement fix** with tests
4. **Verify fix** works
5. **Create PR** with clear description
6. **Link to issue** in PR

## ⚡ Performance Guidelines

### Best Practices
- Avoid inline functions in JSX
- Memoize expensive computations
- Debounce frequent updates
- Use lazy loading for heavy components
- Optimize images and assets

### Performance Checks
```bash
# Build and check bundle size
npm run build

# Check for console warnings
npm run dev  # Check browser console

# Use React DevTools to check re-renders
# Install browser extension and profile
```

### Before/After Comparison
```javascript
// ❌ Causes unnecessary re-renders
onClick={() => handleClick()}

// ✅ Better approach
const handleClickBound = useCallback(() => handleClick(), [])
// Then use: onClick={handleClickBound}
```

## 🔒 Security Guidelines

### Input Validation
```javascript
// Always validate user input
if (!validateCode(code, language)) {
  setError('Invalid input')
  return
}
```

### API Security
```javascript
// Never expose sensitive data
// Use HTTPS only in production
// Validate API responses
```

### XSS Prevention
```javascript
// React escapes by default
// ❌ Avoid innerHTML
element.innerHTML = userInput

// ✅ Use React's built-in escaping
<div>{userInput}</div>
```

## ♿ Accessibility Guidelines

### ARIA Labels
```jsx
<button aria-label="Close menu">X</button>
<svg aria-hidden="true">...</svg>
```

### Semantic HTML
```jsx
// ❌ Non-semantic
<div onClick={...}>Click me</div>

// ✅ Semantic
<button onClick={...}>Click me</button>
```

### Color Contrast
- Use sufficient contrast ratios (4.5:1 for text)
- Don't rely on color alone
- Test with accessibility tools

### Keyboard Navigation
- All interactive elements should be keyboard accessible
- Use tab order appropriately
- Include skip links if needed

## 📚 Learning Resources

### React
- [React Documentation](https://react.dev)
- [React Hooks Guide](https://react.dev/reference/react)
- [React Best Practices](https://react.dev/learn)

### CSS
- [MDN CSS Guide](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [Responsive Design](https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design)

### JavaScript
- [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [ES6+ Features](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

### Web Standards
- [Web Accessibility](https://www.w3.org/WAI/fundamentals/)
- [Web Performance](https://web.dev/performance/)

## 💬 Communication

### Asking for Help
1. Search existing issues and documentation
2. Ask in project discussions
3. Provide clear context and examples
4. Be patient and respectful

### Code Review Feedback
- Respond to all feedback
- Ask questions if unclear
- Make requested changes
- Thank reviewers for feedback

### Reporting Problems
- Be specific about the issue
- Include reproduction steps
- Provide error messages/screenshots
- Mention your environment

## 📊 Contribution Recognition

All contributors are recognized in:
- Git commit history
- Pull request history
- Potential CONTRIBUTORS file
- Project acknowledgments

## ✅ PR Checklist

Before submitting:
- [ ] Feature/fix is complete
- [ ] Code follows style guidelines
- [ ] Comments added for complex logic
- [ ] No console errors/warnings
- [ ] Tested on desktop and mobile
- [ ] Documentation updated
- [ ] No unrelated changes included
- [ ] Branch is up to date with main
- [ ] PR description is clear

## 🚀 After Your PR is Merged

1. **Delete your branch** (safe after merge)
   ```bash
   git branch -d feature/your-feature
   ```

2. **Update your local main**
   ```bash
   git checkout main
   git pull origin main
   ```

3. **Share your contribution!**
   - Mention in team meetings
   - Update your portfolio
   - Help with follow-up PRs

## 🎓 Advanced Topics

### Debugging Tips
```javascript
// Use debugger statement
debugger

// Log with context
console.log('MyComponent state:', { state, props })

// Use React DevTools
// Install browser extension and inspect components
```

### Performance Profiling
```javascript
// Use React.lazy for code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'))

// Use Suspense for loading
<Suspense fallback={<Loading />}>
  <Dashboard />
</Suspense>
```

### Testing (When Implemented)
```bash
# Run tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 🔄 Version Control Tips

### Good Commit Messages
```
✅ Good:
- feat: Add code analyzer component
- fix: Handle empty code input error
- docs: Update API documentation
- style: Fix indentation in helpers.js

❌ Bad:
- fixed stuff
- updates
- asdf
- WIP
```

### Keeping History Clean
```bash
# Interactive rebase to clean up commits
git rebase -i HEAD~3

# Squash commits before PR
git rebase -i main
```

## 📞 Support

**Have questions?**
- Check documentation first
- Review existing code
- Ask in discussions
- Reach out to team

**Need help with:**
- **Setup**: See QUICKSTART.md
- **Code**: Review STRUCTURE.md and components
- **API**: Check API_DOCUMENTATION.md
- **Guidelines**: Review this file

## 🎉 Thank You!

We appreciate all contributions, from code to documentation to feedback. Every contribution helps make CodeOptima better!

---

**Happy Contributing! 🚀**

For questions or discussions, use the project's discussion forums or contact the maintainers.

---

**Last Updated**: 2024  
**Version**: 1.0.0