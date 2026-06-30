import { InventoryForm } from './InventoryForm'
import { InventoryStats } from './InventoryStats'
import { InventoryTable } from './InventoryTable'
import { useInventory } from '../hooks/useInventory'

export function InventoryDashboard() {
  const { products, summary, addProduct, updateProduct, updateStock, removeProduct } = useInventory()

  return (
    <main className="inventory-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="subtitle">Gestión de inventario</p>
          <h1>Sistema para empresa de tecnología</h1>
        </div>
      </header>

      <InventoryStats summary={summary} />

      <div className="dashboard-stack">
        <InventoryForm onAdd={addProduct} />
        <InventoryTable
          products={products}
          onAdjustStock={(id, delta) => updateStock(id, delta)}
          onUpdate={updateProduct}
          onRemove={removeProduct}
        />
      </div>
    </main>
  )
}
