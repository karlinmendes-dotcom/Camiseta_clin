import { createContext, useContext, useReducer, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { useMutation, useQuery } from 'convex/react'
import { useAuth } from './AuthContext'
import { api } from '../../convex/_generated/api'

const CartContext = createContext()

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, items: action.payload, loading: false }
    case 'CLEAR_CART':
      return { ...state, items: [] }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    default:
      return state
  }
}

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    loading: false,
  })
  const { token } = useAuth()

  const addMutation = useMutation(api.cart.add)
  const updateMutation = useMutation(api.cart.update)
  const removeMutation = useMutation(api.cart.remove)
  const clearMutation = useMutation(api.cart.clear)

  // Demo mode: everyone uses the server cart (visitors share the demo user's
  // cart; signed-in users get their own).
  const serverCart = useQuery(api.cart.get, { token: token ?? '' })

  useEffect(() => {
    if (serverCart !== undefined) {
      dispatch({ type: 'SET_CART', payload: serverCart })
    }
  }, [token, serverCart])

  const addToCart = async (product, quantity = 1, size) => {
    if (!size) {
      toast.error('Selecione um tamanho')
      return
    }

    try {
      await addMutation({ token: token ?? '', productId: product._id, quantity, size })
      toast.success('Adicionado ao carrinho!')
    } catch {
      toast.error('Falha ao adicionar ao carrinho')
    }
  }

  const updateCartItem = async (productId, quantity, size) => {
    try {
      await updateMutation({ token: token ?? '', productId, quantity, size })
    } catch {
      toast.error('Falha ao atualizar o carrinho')
    }
  }

  const removeFromCart = async (productId, size) => {
    try {
      await removeMutation({ token: token ?? '', productId, size })
      toast.success('Removido do carrinho')
    } catch {
      toast.error('Falha ao remover do carrinho')
    }
  }

  const clearCart = async () => {
    try {
      await clearMutation({ token: token ?? '' })
    } catch {
      toast.error('Falha ao limpar o carrinho')
      return
    }
    dispatch({ type: 'CLEAR_CART' })
    toast.success('Carrinho limpo!')
  }

  const getCartTotal = () => {
    return state.items.reduce((total, item) => total + (item.product.price * item.quantity), 0)
  }

  const getCartItemsCount = () => {
    return state.items.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        loading: state.loading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
