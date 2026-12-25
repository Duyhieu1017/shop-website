import { expect, test, type Page } from '@playwright/test'
import content from './content.json' with { type: 'json' }
import { fake } from './fake'

/** WIS giả: trang ở địa chỉ khác nhúng website, ghi lại tin website gửi sang. */
async function host(page: Page, origin: string) {
  await fake(page)
  await page.goto(`${origin}/`)
  return page.frameLocator('iframe')
}
const got = (page: Page) => page.evaluate(() => (window as unknown as { got: Array<{ type: string }> }).got)
const show = (page: Page, message: object) =>
  page.evaluate((m) => document.querySelector('iframe')!.contentWindow!.postMessage({ type: 'shop-show', page: '/', zone: '', field: '', jump: 0, content: {}, photos: {}, ...m }, 'http://localhost:4191'), message)

test.describe('Xem trước trong WIS', () => {
  test.use({ viewport: { width: 1320, height: 760 } })

  test('hiện bản nháp, báo chỗ bấm, không rời trang', async ({ page }) => {
    const site = await host(page, 'http://localhost:4999')
    await expect.poll(() => got(page)).toContainEqual({ type: 'shop-ready' })
    await show(page, { zone: 'slide_2', field: 'title', jump: 1, content: { slide_2: { ...content.slide_2, title: 'Chữ đang gõ' } } })
    const title = site.locator('[data-edit="slide_2"] [data-field="title"]')
    await expect(title).toHaveText('Chữ đang gõ')
    await expect(title).toHaveCSS('background-image', /255, 224, 138/)
    await site.locator('[data-edit="slide_2"] [data-field="a_label"]').click()
    await expect.poll(() => got(page)).toContainEqual({ type: 'shop-pick', zone: 'slide_2', field: 'a_label' })
    await expect(title).toBeVisible()
  })

  test('mở đúng trang và khối WIS chọn', async ({ page }) => {
    const site = await host(page, 'http://localhost:4999')
    await expect.poll(() => got(page)).toContainEqual({ type: 'shop-ready' })
    await show(page, { page: '/gioi-thieu', zone: 'about_end', jump: 1, content: { about: { ...content.about, end_title: 'Khung cuối đang gõ' } } })
    await expect(site.locator('[data-edit="about_end"] [data-field="end_title"]')).toHaveText('Khung cuối đang gõ')
    await expect(site.locator('[data-edit="about_end"]')).toBeInViewport()
  })

  test('địa chỉ khác nhúng thì không nhận bản nháp, không báo gì', async ({ page }) => {
    const site = await host(page, 'http://localhost:4998')
    const title = site.getByRole('heading', { name: content.slide_1.title }).first()
    await expect(title).toBeVisible()
    await show(page, { content: { slide_1: { ...content.slide_1, title: 'Chữ lạ' } } })
    await title.click()
    await expect(title).toBeVisible()
    expect(await got(page)).toEqual([])
  })
})
