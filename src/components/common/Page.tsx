import React from 'react';
import { StyleSheet, ViewProps, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme';

export const Page: React.FC<ViewProps> = ({ children, style, ...props }) => {
    return (
        <SafeAreaView style={[styles.container, style]} {...props} edges={['top']}>
            <StatusBar barStyle="light-content" />
            {children}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
});
