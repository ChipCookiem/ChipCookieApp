import { View, Text } from 'react-native'
import React from 'react'
import CreateItem from '@/src/components/create-item-component'

export default function createItem() {
  return (
    <CreateItem /> //this view in components folder as it needs to be reusable for different purposes
  )
}