import { useEffect } from 'react'
import { SHOP_NAME } from '@/content/shop'

export const useTitle = (title?: string) => useEffect(() => { document.title = title ? `${title} | ${SHOP_NAME}` : SHOP_NAME }, [title])
