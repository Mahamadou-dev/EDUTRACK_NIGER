import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs?: BreadcrumbItem[];
    rightAction?: {
        icon: string;
        onPress: () => void;
    };
    showBackButton?: boolean;
}

export const ScreenHeader = ({
    title,
    subtitle,
    breadcrumbs = [],
    rightAction,
    showBackButton = true
}: ScreenHeaderProps) => {
    const router = useRouter();

    return (
        <View style={{ paddingHorizontal: 24, paddingTop: 4, paddingBottom: 48, backgroundColor: '#1e1b4b', borderBottomLeftRadius: 48, borderBottomRightRadius: 48, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 20 }}>
            {/* Top Row: Path/Breadcrumbs */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
                {showBackButton && (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => router.back()}
                        style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginRight: 16 }}
                    >
                        <Text style={{ color: 'white', fontSize: 18 }}>←</Text>
                    </TouchableOpacity>
                )}

                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    {breadcrumbs.map((crumb, index) => (
                        <React.Fragment key={index}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                disabled={!crumb.href}
                                onPress={() => crumb.href && router.push(crumb.href as any)}
                            >
                                <Text style={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, color: index === breadcrumbs.length - 1 ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}>
                                    {crumb.label}
                                </Text>
                            </TouchableOpacity>
                            {index < breadcrumbs.length - 1 && (
                                <Text style={{ color: 'rgba(255,255,255,0.2)', marginHorizontal: 8, fontSize: 8, marginTop: 2 }}>●</Text>
                            )}
                        </React.Fragment>
                    ))}
                </View>

                {rightAction && (
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={rightAction.onPress}
                        style={{ width: 40, height: 40, backgroundColor: '#f59e0b', borderRadius: 12, alignItems: 'center', justifyContent: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
                    >
                        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{rightAction.icon}</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Title Section */}
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: 'white', fontSize: 30, fontWeight: '900', letterSpacing: -1, textAlign: 'center' }}>
                    {title}
                </Text>
                {subtitle && (
                    <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2, marginTop: 8, textAlign: 'center' }}>
                        {subtitle}
                    </Text>
                )}
            </View>
        </View>
    );
};
