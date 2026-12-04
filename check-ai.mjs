// Verifies the Gemini integration without starting the web server. Run: npm run check-ai
process.env.VOXPILOT_NO_LISTEN='1';
const {aiSelfTest}=await import('./server.js');
const r=await aiSelfTest();
for(const s of r.steps)console.log(`${s.ok?'✓':'✗'} ${s.name}${s.detail?' – '+s.detail:''}`);
console.log(r.ok?'\nGemini integration OK.':'\nGemini integration has problems (see ✗ above). The app still works with the rule-based parser.');
process.exit(r.ok?0:1);
