import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { theme } from '../../theme';

interface CustomTextProps extends TextProps {
    variant?: keyof typeof theme.typography;
    color?: keyof typeof theme.colors.text | string;
    align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const Text: React.FC<CustomTextProps> = ({
    children,
    variant = 'body',
    color = 'primary',
    align = 'left',
    style,
    ...props
}) => {
    const textColor = theme.colors.text[color as keyof typeof theme.colors.text] || color;

    return (
        <RNText
            style={[
                { color: textColor, textAlign: align },
                theme.typography[variant],
                style,
            ]}
            {...props}
        >
            {children}
        </RNText>
    );
};
