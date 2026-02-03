import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { theme } from '../../theme';

interface CardProps extends ViewProps {
    padding?: keyof typeof theme.spacing;
}

export const Card: React.FC<CardProps> = ({ children, padding = 'md', style, ...props }) => {
    return (
        <View
            style={[
                styles.card,
                { padding: theme.spacing[padding] },
                style,
            ]}
            {...props}
        >
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
    },
});
