import { DemoPanel } from '~/panel/demo-panel'
import type { PanelGateway } from '~/panel/gateway'
import { HttpPanel } from '~/panel/http-panel'
import { ApiClient } from '~/services/api-client'
import { DemoGateway } from '~/services/demo-gateway'
import { DemoStore } from '~/services/demo-store'
import type { ShopGateway } from '~/services/gateway'
import { HttpGateway } from '~/services/http-gateway'

/** The one place that knows whether Django or the static preview answers. */
export default defineNuxtPlugin(() => {
  const { app, public: { demo } } = useRuntimeConfig()
  setAssetBase(app.cdnURL || app.baseURL)
  const gateways = (shop: ShopGateway, panel: PanelGateway) => ({ provide: { shop, panel } })
  if (demo) {
    const store = new DemoStore(assetUrl('/demo'))
    return gateways(new DemoGateway(store), new DemoPanel(store))
  }
  const api = new ApiClient(useRequestFetch())
  return gateways(new HttpGateway(api), new HttpPanel(api))
})
