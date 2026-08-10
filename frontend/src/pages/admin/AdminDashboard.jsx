import { useState, useEffect } from 'react';
import {
  PackageIcon,
  UsersIcon,
  ShoppingCartIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  Package,
  FileText,
  Image as ImageIcon,
  Tag,
  X,
  Activity,
  Terminal,
  ArrowRight
} from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { CURRENCY } from '../../config/constants';

const AdminDashboard = () => {
  const { token } = useAuth();

  const statsData = useQuery(api.admin.dashboardStats, { token: token ?? '' });
  const productsData = useQuery(api.products.list, { limit: 5 });
  const ordersData = useQuery(api.orders.listAll, { token: token ?? '', limit: 5 });

  const createProduct = useMutation(api.products.create);
  const updateProduct = useMutation(api.products.update);
  const deleteProduct = useMutation(api.products.remove);

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0
  });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    stock: '',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'White', 'Blue', 'Red']
  });

  useEffect(() => {
    if (statsData !== undefined && productsData !== undefined && ordersData !== undefined) {
      setStats(statsData.stats);
      setProducts(productsData.products);
      setOrders(ordersData.orders);
      setLoading(false);
    }
  }, [statsData, productsData, ordersData]);

  const resetProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      price: '',
      image: '',
      category: '',
      stock: '',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'White', 'Blue', 'Red']
    });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        token,
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        image: productForm.image,
        category: productForm.category,
        stock: Number(productForm.stock),
        sizes: productForm.sizes,
        colors: productForm.colors,
      };
      if (editingProduct) {
        await updateProduct({ ...payload, id: editingProduct._id });
        toast.success('Produto atualizado');
      } else {
        await createProduct(payload);
        toast.success('Produto criado');
      }
      setShowProductForm(false);
      setEditingProduct(null);
      resetProductForm();
    } catch (error) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      stock: product.stock,
      sizes: product.sizes || ['S', 'M', 'L', 'XL'],
      colors: product.colors || ['Black', 'White', 'Blue', 'Red']
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!confirm('CONFIRMAR EXCLUSÃO: Esta ação não pode ser desfeita.')) return;

    try {
      await deleteProduct({ token, id: productId });
      toast.success('Item removido');
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  // --- STYLES ---
  const inputClass = "w-full bg-transparent border-b border-zinc-800 text-white p-3 focus:border-white focus:outline-none transition-colors font-mono text-sm placeholder-zinc-600";
  const labelClass = "text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1 block";

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white font-mono animate-pulse">CARREGANDO DADOS DO SISTEMA...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-white selection:text-black pb-20">

      {/* Header */}
      <header className="border-b border-zinc-800 sticky top-0 bg-black/80 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase flex items-center gap-3">
              <Terminal className="w-6 h-6" />
              Console_Admin
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Sistema Operacional</p>
            </div>
          </div>

          <button
            onClick={() => { setEditingProduct(null); resetProductForm(); setShowProductForm(true); }}
            className="bg-white text-black hover:bg-zinc-200 px-6 py-3 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 group"
          >
            <PlusIcon className="h-4 w-4 group-hover:rotate-90 transition-transform" />
            Novo Item
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-zinc-800 mb-16 bg-zinc-900/20">
          <div className="p-8 border-b md:border-b-0 lg:border-r border-zinc-800 hover:bg-zinc-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono text-zinc-500 group-hover:text-white transition-colors">TOTAL_DE_PRODUTOS</span>
              <PackageIcon className="h-4 w-4 text-zinc-600" />
            </div>
            <p className="text-4xl font-bold font-mono">{stats.totalProducts.toString().padStart(2, '0')}</p>
          </div>

          <div className="p-8 border-b md:border-b-0 lg:border-r border-zinc-800 hover:bg-zinc-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono text-zinc-500 group-hover:text-white transition-colors">TOTAL_DE_PEDIDOS</span>
              <ShoppingCartIcon className="h-4 w-4 text-zinc-600" />
            </div>
            <p className="text-4xl font-bold font-mono">{stats.totalOrders.toString().padStart(2, '0')}</p>
          </div>

          <div className="p-8 border-b md:border-r-0 lg:border-r border-zinc-800 hover:bg-zinc-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono text-zinc-500 group-hover:text-white transition-colors">USUARIOS_ATIVOS</span>
              <UsersIcon className="h-4 w-4 text-zinc-600" />
            </div>
            <p className="text-4xl font-bold font-mono">{stats.totalUsers.toString().padStart(2, '0')}</p>
          </div>

          <div className="p-8 border-zinc-800 hover:bg-zinc-900 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono text-zinc-500 group-hover:text-white transition-colors">RECEITA</span>
              <Activity className="h-4 w-4 text-zinc-600" />
            </div>
            <p className="text-4xl font-bold font-mono text-white">{CURRENCY}{stats.totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Recent Products */}
          <section>
            <div className="flex items-center justify-between mb-6 border-b border-zinc-800 pb-4">
              <h2 className="text-xl font-bold uppercase tracking-tight flex items-center gap-3">
                <PackageIcon className="h-5 w-5 text-zinc-500" />
                Registro de Estoque
              </h2>
              <span className="text-xs font-mono text-zinc-500">ULTIMAS_ENTRADAS</span>
            </div>

            <div className="space-y-1">
              {products.map((product) => (
                <div key={product._id} className="group flex items-center justify-between p-4 border border-zinc-800/50 bg-zinc-900/20 hover:bg-zinc-900 hover:border-zinc-700 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-zinc-800 overflow-hidden">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div>
                      <p className="font-bold text-sm uppercase tracking-wide">{product.name}</p>
                      <p className="text-xs font-mono text-zinc-500 mt-1">{CURRENCY}{product.price} // ESTOQUE: {product.stock}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="p-2 hover:bg-white hover:text-black border border-zinc-700 transition-colors"
                    >
                      <EditIcon className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product._id)}
                      className="p-2 hover:bg-red-600 hover:text-white hover:border-red-600 border border-zinc-700 transition-colors"
                    >
                      <TrashIcon className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Orders */}
          <section>
            <div className="flex items-center justify-between mb-6 border-b border-zinc-800 pb-4">
              <h2 className="text-xl font-bold uppercase tracking-tight flex items-center gap-3">
                <ShoppingCartIcon className="h-5 w-5 text-zinc-500" />
                Registro de Transações
              </h2>
              <span className="text-xs font-mono text-zinc-500">ATIVIDADE_RECENTE</span>
            </div>

            <div className="space-y-1">
              {orders.map((order) => (
                <div key={order._id} className="p-4 border border-zinc-800/50 bg-zinc-900/20 hover:bg-zinc-900 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.5 text-zinc-400">#{order._id.slice(-6).toUpperCase()}</span>
                    </div>
                    <div className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                      order.orderStatus === 'delivered' ? 'border-green-900 text-green-500 bg-green-900/10' :
                      order.orderStatus === 'shipped' ? 'border-blue-900 text-blue-500 bg-blue-900/10' :
                      'border-yellow-900 text-yellow-500 bg-yellow-900/10'
                    }`}>
                      {order.orderStatus}
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <p className="text-xs text-zinc-500 font-mono">
                      {new Date(order._creationTime).toLocaleDateString()}
                    </p>
                    <p className="font-mono font-bold">{CURRENCY}{order.totalAmount}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Modal Overlay */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-zinc-700 w-full max-w-xl shadow-2xl relative animate-in fade-in zoom-in duration-200">

            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-zinc-800 bg-zinc-900/30">
              <h2 className="text-lg font-bold uppercase tracking-widest flex items-center gap-2">
                {editingProduct ? '>> ATUALIZAR_BANCO' : '>> NOVO_PRODUTO'}
              </h2>
              <button
                onClick={() => {
                  setShowProductForm(false);
                  setEditingProduct(null);
                }}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleProductSubmit} className="p-6 md:p-8 space-y-6 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800">

              <div className="space-y-6">
                <div>
                  <label className={labelClass}>Nome do Produto</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className={inputClass}
                      placeholder="DIGITE O NOME"
                      required
                    />
                    <Package className="absolute right-2 top-3 w-4 h-4 text-zinc-700" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Especificações</label>
                  <div className="relative">
                    <textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      className={`${inputClass} min-h-[80px] resize-none`}
                      placeholder="DIGITE OS DETALHES"
                      rows="3"
                      required
                    />
                    <FileText className="absolute right-2 top-3 w-4 h-4 text-zinc-700" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className={labelClass}>Preço Unitário</label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className={inputClass}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Quantidade em Estoque</label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      className={inputClass}
                      placeholder="0"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>URL da Imagem</label>
                  <div className="relative">
                    <input
                      type="url"
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      className={inputClass}
                      placeholder="HTTPS://"
                      required
                    />
                    <ImageIcon className="absolute right-2 top-3 w-4 h-4 text-zinc-700" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Categoria</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className={inputClass}
                      placeholder="CATEGORIA"
                      required
                    />
                    <Tag className="absolute right-2 top-3 w-4 h-4 text-zinc-700" />
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-white text-black hover:bg-zinc-200 font-bold uppercase tracking-widest py-4 transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {editingProduct ? 'Atualizar' : 'Criar Produto'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingProduct(null);
                  }}
                  className="flex-1 bg-transparent border border-zinc-800 text-zinc-400 hover:text-white hover:border-white font-bold uppercase tracking-widest py-4 transition-all text-sm"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
