import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
for(const width of [390,1440]){
 test('Portada, navegación y concierge a '+width+' px',async({page})=>{
 await mkdir('docs/visual',{recursive:true});
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(pathToFileURL(resolve('cf-handoff/prototype.html')).href);await page.screenshot({path:'docs/visual/baseline-'+width+'.png'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.name));
 await page.goto('/');await expect(page.locator('h1')).toContainText('Fuenzalida');await expect(page.getByText('Diagnóstico',{exact:true})).toHaveCount(0);
 await page.screenshot({path:'docs/visual/archive-'+width+'.png'});
 const axe=await new AxeBuilder({page}).analyze();expect(axe.violations.map(v=>v.id)).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const press=async(a:string,v?:string)=>page.locator('[data-a="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]')+':visible').first().click();
 await press('page','archive');await press('category','identity');await press('zoom','1.25');
 await page.locator('#stage').focus();await page.keyboard.press('ArrowRight');const camera=await page.locator('#world').getAttribute('style');
 await press('mode','index');await press('story','p1');await press('light','p1');await expect(page.locator('dialog')).toBeVisible();await page.keyboard.press('Escape');await press('moodToggle','p1');await press('back');await press('mode','world');expect(await page.locator('#world').getAttribute('style')).toBe(camera);
 await press('cinema','identity');await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');
 await press('page','mood');await press('moodFilter');await expect(page.locator('.mooditem')).toHaveCount(1);await press('book');await press('choose','purpose|Marca personal');await press('bookingStep','1');await press('choose','style|Editorial');await press('bookingStep','1');await expect(page.getByText('Plataformas, formatos y looks (opcional)')).toBeVisible();
 for(let i=0;i<3;i++)await press('bookingStep','1');await page.locator('[data-field=name]').fill('Prueba de archivo');await page.locator('[data-field=email]').fill('qa-'+randomUUID()+'@example.invalid');await press('bookingStep','1');await expect(page.getByText('Carácter',{exact:true})).toBeVisible();await page.getByRole('checkbox').check();await press('bookingStep','1');await expect(page.getByText('Solicitud recibida.',{exact:false})).toBeVisible();expect(errors).toEqual([]);
 });
}
