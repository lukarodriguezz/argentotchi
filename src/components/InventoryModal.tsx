import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { INVENTORY_ITEMS, InventoryItem } from '../constants/inventoryConfig';

interface InventoryModalProps {
  visible: boolean;
  onClose: () => void;
  pesos: number;
  priceMultiplier: number;
  inventory: Record<string, number>;
  onBuy: (itemId: string) => void;
  onUse: (itemId: string) => void;
}

const InventoryModal: React.FC<InventoryModalProps> = ({
  visible,
  onClose,
  pesos,
  priceMultiplier,
  inventory,
  onBuy,
  onUse,
}) => {
  const [activeTab, setActiveTab] = useState<'shop' | 'backpack'>('shop');

  const renderItem = (item: InventoryItem, isBackpack: boolean) => {
    const quantity = inventory[item.id] || 0;
    const currentCost = Math.ceil(item.cost * priceMultiplier);
    
    if (isBackpack && quantity <= 0) return null;

    return (
      <View key={item.id} style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemIcon}>{item.icon}</Text>
          <View style={styles.itemTitleContainer}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>
          </View>
        </View>

        <View style={styles.itemFooter}>
          <View style={styles.effectsRow}>
            {Object.entries(item.effects).map(([stat, val]) => (
              <View key={stat} style={styles.effectBadge}>
                <Text style={styles.effectText}>
                  {val && val > 0 ? '+' : ''}{val} {stat.substring(0, 3)}
                </Text>
              </View>
            ))}
          </View>

          {isBackpack ? (
            <TouchableOpacity
              style={styles.useButton}
              onPress={() => onUse(item.id)}
            >
              <Text style={styles.buttonText}>Usar ({quantity})</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.buyButton, pesos < currentCost && styles.buyButtonDisabled]}
              onPress={() => onBuy(item.id)}
            >
              <Text style={styles.buttonText}>${currentCost}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <SafeAreaView style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>🏪 Kiosquito & Mochila</Text>
            <View style={styles.pesosBadge}>
              <Text style={styles.pesosText}>$ {pesos}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'shop' && styles.tabActive]}
              onPress={() => setActiveTab('shop')}
            >
              <Text style={[styles.tabText, activeTab === 'shop' && styles.tabTextActive]}>
                Tienda
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'backpack' && styles.tabActive]}
              onPress={() => setActiveTab('backpack')}
            >
              <Text style={[styles.tabText, activeTab === 'backpack' && styles.tabTextActive]}>
                Mochila
              </Text>
            </TouchableOpacity>
          </View>

          {/* List */}
          <ScrollView style={styles.scroll}>
            {Object.values(INVENTORY_ITEMS).map((item) =>
              renderItem(item, activeTab === 'backpack')
            )}
            {activeTab === 'backpack' && Object.values(inventory).every(v => v === 0) && (
              <Text style={styles.emptyText}>Mochila vacía. ¡Andá a comprar algo, che!</Text>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
  },
  pesosBadge: {
    backgroundColor: '#27AE60',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 10,
  },
  pesosText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    fontSize: 20,
    color: '#999',
  },
  tabs: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#74ACDF',
  },
  tabText: {
    fontWeight: '700',
    color: '#666',
  },
  tabTextActive: {
    color: '#FFF',
  },
  scroll: {
    paddingHorizontal: 15,
  },
  itemCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  itemIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  itemTitleContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#333',
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 12,
    color: '#777',
    fontStyle: 'italic',
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  effectsRow: {
    flexDirection: 'row',
    gap: 5,
  },
  effectBadge: {
    backgroundColor: '#F0F7FF',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  effectText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5599CC',
  },
  buyButton: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 8,
  },
  buyButtonDisabled: {
    backgroundColor: '#999',
  },
  useButton: {
    backgroundColor: '#74ACDF',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 13,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default InventoryModal;
