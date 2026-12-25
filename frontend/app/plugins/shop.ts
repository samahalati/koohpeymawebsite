import { DemoGateway } from '~/services/demo-gateway'
import type { ShopGateway } from '~/services/gateway'
import { HttpGateway } from '~/services/http-gateway'

export default defineNuxtPlugin(() => {
  const { app, public: { demo } } = useRuntimeConfig()
  setAssetBase(app.cdnURL || app.baseURL)
  const shop: ShopGateway = demo ? new DemoGateway(assetUrl('/demo/data.json')) : new HttpGateway(useRequestFetch())
  return { provide: { shop } }
})
