import { getRouterName } from '../helper/dev'
import { Hono } from './quick'

describe('hono/quick preset', () => {
  it('Should have SmartRouter + LinearRouter', async () => {
    const app = new Hono()
    expect(getRouterName(app)).toBe('SmartRouter + LinearRouter')
  })

  it('Should apply middleware on an optional parameter before a wildcard', async () => {
    // https://github.com/honojs/hono/issues/5799
    const app = new Hono()
    app.use('/admin/:id?/*', async (c, next) => {
      if (c.req.header('x-key') !== 'ok') {
        return c.text('blocked', 401)
      }
      await next()
    })
    app.get('/admin/secret', (c) => c.text('secret'))

    const blocked = await app.request('/admin/secret')
    expect(blocked.status).toBe(401)
    expect(await blocked.text()).toBe('blocked')

    const allowed = await app.request('/admin/secret', {
      headers: { 'x-key': 'ok' },
    })
    expect(allowed.status).toBe(200)
    expect(await allowed.text()).toBe('secret')
  })
})

describe('Generics for Bindings and Variables', () => {
  interface CloudflareBindings {
    MY_VARIABLE: string
  }

  it('Should not throw type errors', () => {
    // @ts-expect-error Bindings should extend object
    new Hono<{
      Bindings: number
    }>()

    const appWithInterface = new Hono<{
      Bindings: CloudflareBindings
    }>()

    appWithInterface.get('/', (c) => {
      expectTypeOf(c.env.MY_VARIABLE).toMatchTypeOf<string>()
      return c.text('/')
    })

    const appWithType = new Hono<{
      Bindings: {
        foo: string
      }
    }>()

    appWithType.get('/', (c) => {
      expectTypeOf(c.env.foo).toMatchTypeOf<string>()
      return c.text('Hello Hono!')
    })
  })
})
