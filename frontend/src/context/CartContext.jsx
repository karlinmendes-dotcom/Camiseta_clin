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

  // Server cart (reactive) for signed-in users; localStorage cart for guests.
  const serverCart = useQuery(api.cart.get, token ? { token } : 'skip')

  useEffect(() => {
    if (token) {
      if (serverCart !== undefined) {
        dispatch({ type: 'SET_CART', payload: serverCart })
      }
    } else {
      const savedCart = localStorage.getItem('cart')
      dispatch({ type: 'SET_CART', payload: savedCart ? JSON.parse(savedCart) : [] })
    }
  }, [token, serverCart])

  const addToCart = async (product, quantity = 1, size) => {
    if (!size) {
      toast.error('Please select a size')
      return
    }

    if (!token) {
      const newItem = { product, quantity, size }
      const updatedCart = [...state.items, newItem]
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      dispatch({ type: 'SET_CART', payload: updatedCart })
      toast.success('Added to cart!')
      return
    }

    try {
      await addMutation({ token, productId: product._id, quantity, size })
      toast.success('Added to cart!')
    } catch {
      toast.error('Failed to add to cart')
    }
  }

  const updateCartItem = async (productId, quantity, size) => {
    if (!token) {
      const updatedCart = state.items.map((item) =>
        item.product._id === productId && item.size === size
          ? { ...item, quantity }
          : item
      )
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      dispatch({ type: 'SET_CART', payload: updatedCart })
      return
    }

    try {
      await updateMutation({ token, productId, quantity, size })
    } catch {
      toast.error('Failed to update cart')
    }
  }

  const removeFromCart = async (productId, size) => {
    if (!token) {
      const updatedCart = state.items.filter(
        (item) => item.product._id !== productId || item.size !== size
      )
      localStorage.setItem('cart', JSON.stringify(updatedCart))
      dispatch({ type: 'SET_CART', payload: updatedCart })
      toast.success('Removed from cart')
      return
    }

    try {
      await removeMutation({ token, productId, size })
      toast.success('Removed from cart')
    } catch {
      toast.error('Failed to remove from cart')
    }
  }

  const clearCart = async () => {
    if (token) {
      try {
        await clearMutation({ token })
      } catch {
        toast.error('Failed to clear cart')
        return
      }
    }
    dispatch({ type: 'CLEAR_CART' })
    localStorage.removeItem('cart')
    toast.success('Cart cleared!')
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
