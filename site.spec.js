const { test, expect } = require('@playwright/test');

async function visitWithoutMusicPrompt(page,path='/'){
  await page.goto(path);
  const prompt=page.locator('#musicModal');
  if(await prompt.isVisible()) await page.getByRole('button',{name:/এখন নয়/}).click();
}

test('বাংলা নববর্ষ ২০২৭ মূল শুভেচ্ছা এবং গান সম্মতি',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page).toHaveTitle(/শুভ নববর্ষ ২০২৭, মিমি/);
  await expect(page.getByRole('heading',{name:/শুভ নববর্ষ/})).toBeVisible();
  await expect(page.locator('#musicModal')).toBeVisible();
  await expect(page.locator('#youtubePlayer iframe')).toHaveCount(0);
  await expect(errors).toEqual([]);
});

test('কাউন্টডাউন ২০২৭ দেখায় এবং বাংলা সংখ্যার কনটেন্ট আছে',async({page})=>{
  await visitWithoutMusicPrompt(page);
  await expect(page.locator('#countdown')).toBeVisible();
  await expect(page.locator('#countDays')).not.toBeEmpty();
  await expect(page.locator('#pageIndicator')).toContainText('২০২৭');
});

test('নববর্ষের পাঁচটি আলাদা পাতা ও ব্রাউজার ইতিহাস কাজ করে',async({page})=>{
  await visitWithoutMusicPrompt(page);
  await page.getByRole('button',{name:/তোমার জন্য শুভেচ্ছাটি দেখো/}).click();
  await expect(page).toHaveURL(/#letter$/);await expect(page.locator('#page-letter')).toBeVisible();
  await page.getByRole('button',{name:/আরও একটু এগিয়ে চলো/}).click();
  await expect(page.locator('#page-moments')).toBeVisible();
  await page.getByRole('button',{name:/তোমার জন্য একটি ইচ্ছে/}).click();
  await expect(page.locator('#page-wish')).toBeVisible();
  await page.getByRole('button',{name:/শেষ পাতায় চলো/}).click();
  await expect(page.locator('#page-finale')).toContainText('তোমাকেই সারা জীবন চাই');
  await page.goBack();await expect(page.locator('#page-wish')).toBeVisible();
});

test('নিজের শুভেচ্ছা লিখলে ডায়ালগ খোলে এবং Escape-এ বন্ধ হয়',async({page})=>{
  await visitWithoutMusicPrompt(page,'/#wish');
  await page.locator('#wishInput').fill('শুভ নববর্ষ মিমি');
  await page.getByRole('button',{name:/ভালোবাসা দিয়ে পাঠাও/}).click();
  const dialog=page.locator('#wishModal');
  await expect(dialog).toBeVisible();await expect(dialog).toContainText('শুভ নববর্ষ মিমি');
  await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
  await expect(page.locator('#wishInput')).toBeFocused();
});

test('ছবি ও ভিডিও কাস্টমাইজেশন প্যানেল খোলে',async({page})=>{
  await visitWithoutMusicPrompt(page);
  await page.getByRole('button',{name:/ছবি \/ ভিডিও যোগ করো/}).click();
  await expect(page.locator('#mediaPanel')).toBeVisible();
  await expect(page.locator('#photoUpload')).toHaveAttribute('accept',/image/);
  await expect(page.locator('#videoUpload')).toHaveAttribute('accept',/video/);
  await page.getByRole('button',{name:'বন্ধ করো'}).last().click();
  await expect(page.locator('#mediaPanel')).toBeHidden();
});

test('মোবাইলে অনুভূমিক স্ক্রল নেই এবং প্রধান শুভেচ্ছা দেখা যায়',async({page})=>{
  await page.setViewportSize({width:360,height:800});await visitWithoutMusicPrompt(page);
  await expect(page.getByRole('heading',{name:/শুভ নববর্ষ/})).toBeVisible();
  const d=await page.evaluate(()=>({w:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth}));
  expect(d.sw).toBeLessThanOrEqual(d.w);
});

test('সব পাতা সরাসরি hash দিয়ে খোলে',async({page})=>{
  for(const name of ['home','letter','moments','wish','finale']){
    await visitWithoutMusicPrompt(page,'/#'+name);
    await expect(page.locator('#page-'+name)).toBeVisible();
  }
});

test('দর্শক অনুমতি না দিলে গান শুরু হয় না',async({page})=>{
  await page.goto('/');await expect(page.locator('#musicModal')).toBeVisible();
  await page.getByRole('button',{name:/এখন নয়/}).click();
  await expect(page.locator('#youtubePlayer iframe')).toHaveCount(0);
});

test('দর্শক সম্মতি দিলে গান চালু এবং বন্ধ করা যায়',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:/হ্যাঁ, গানটি চালাও/}).click();
  await expect(page.locator('#youtubePlayer iframe')).toHaveAttribute('src',/youtube.com\/embed\/0vOMp4_fnoY.*autoplay=1/);
  await page.locator('#soundToggle').click();await expect(page.locator('#youtubePlayer iframe')).toHaveCount(0);
});
