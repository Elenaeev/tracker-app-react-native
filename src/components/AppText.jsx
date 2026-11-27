import { Text } from 'react-native';
import { Fonts } from '../constants/theme';


export default function AppText({ style, ...props }) {
    return (
        <Text
            {...props}
            style={[{ fontFamily: Fonts.regular }, style]}
        />
    );
}