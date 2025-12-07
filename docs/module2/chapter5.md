---
sidebar_position: 5
---

# Chapter 5: Sensing the Simulated World

Building upon our understanding of physics simulation from Chapter 4, this chapter dives into how robots perceive their surroundings within a virtual environment. Just as physical robots rely on an array of sensors, simulated robots also need virtual counterparts to gather information about the simulated world. We will learn to integrate various virtual sensors into our robot models and retrieve their data via ROS 2 topics.

## 5.1 Introduction to Virtual Sensors

Virtual sensors in simulators like Gazebo mimic the behavior of real-world sensors. They provide data streams (e.g., images, depth maps, laser scans, IMU readings) that your robot's software can process. This allows you to develop and test perception algorithms long before deploying them on physical hardware.

Common types of virtual sensors include:

*   **Cameras:** RGB, Depth, RGB-D.
*   **LiDAR (Laser Scanners):** 2D and 3D point clouds.
*   **IMU (Inertial Measurement Unit):** Accelerometer and gyroscope data.
*   **Contact Sensors:** Detect collisions.
*   **Sonar/Ultrasonic:** Ranging sensors.

## 5.2 Integrating Virtual Sensors into Simulated Robots

To add sensors to your robot in Gazebo, you typically extend your URDF with Gazebo-specific sensor definitions using the `<gazebo>` tag. These tags are usually placed within a `<link>` element to indicate that the sensor is attached to that link.

### 5.2.1 Adding a Virtual Camera

Let's add a simple RGB camera to our `two_link_arm` model. We'll create a new URDF file, `two_link_arm_with_camera.urdf`, that includes the necessary Gazebo sensor plugins.

First, make sure you have the necessary `gazebo_ros` packages:

```bash
sudo apt install ros-jazzy-gazebo-ros # If not already installed
```

Create a new URDF file `urdf/two_link_arm_with_camera.urdf`:

```bash
cd ~/ros2_ws/src/my_robot_controller/urdf
touch two_link_arm_with_camera.urdf
```

Add the following content to `urdf/two_link_arm_with_camera.urdf`. This example will extend the `link2` to include a camera:

```xml
<?xml version="1.0"?>
<robot name="two_link_arm_with_camera">

  <!-- Base Link -->
  <link name="base_link">
    <inertial>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <mass value="0.1"/>
      <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
    </inertial>
    <visual>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
    </collision>
  </link>

  <!-- Link 1 -->
  <link name="link1">
    <inertial>
      <origin xyz="0 0 0.15" rpy="0 0 0"/>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.0001"/>
    </inertial>
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
    </collision>
  </link>

  <!-- Joint 1 (connects base_link to link1) -->
  <joint name="joint1" type="revolute">
    <parent link="base_link"/>
    <child link="link1"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <!-- Link 2 -->
  <link name="link2">
    <inertial>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <mass value="0.3"/>
      <inertia ixx="0.0005" ixy="0" ixz="0" iyy="0.0005" iyz="0" izz="0.00005"/>
    </inertial>
    <visual>
      <geometry>
        <cylinder radius="0.04" length="0.2"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.04" length="0.2"/>
      </geometry>
    </collision>
  </link>

  <!-- Joint 2 (connects link1 to link2) -->
  <joint name="joint2" type="revolute">
    <parent link="link1"/>
    <child link="link2"/>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <!-- Gazebo specific tags for camera -->
  <gazebo reference="link2">
    <sensor name="camera" type="camera">
      <pose>0 0 0.1 0 0 0</pose> <!-- Position relative to link2 -->
      <visualize>true</visualize>
      <update_rate>30.0</update_rate>
      <camera>
        <horizontal_fov>1.089</horizontal_fov>
        <image>
          <width>640</width>
          <height>480</height>
          <format>R8G8B8</format>
        </image>
        <clip>
          <near>0.05</near>
          <far>8.0</far>
        </clip>
      </camera>
      <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
        <ros> <!-- ROS 2 specific configuration -->
          <namespace>camera</namespace>
          <argument>--ros-args --remap __tf:=tf_camera</argument> <!-- Remap TF for camera -->
          <argument>--ros-args --remap camera/image_raw:=image_raw</argument>
          <argument>--ros-args --remap camera/camer-info:=camer-info</argument>
        </ros>
        <camer-name>two_link_camera</camer-name>
        <frame_name>camera_frame</frame_name>
        <hack_baseline>0.07</hack_baseline>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Camera Frame (for TF2) -->
  <link name="camera_frame"/>
  <joint name="camera_joint" type="fixed">
    <parent link="link2"/>
    <child link="camera_frame"/>
    <origin xyz="0 0 0.1" rpy="0 0 0"/>
  </joint>

</robot>
```

**Key additions in the URDF:**
*   `<gazebo reference="link2">`: This block applies Gazebo-specific properties to `link2`. This is where sensors are usually defined.
*   `<sensor name="camera" type="camera">`: Defines a camera sensor.
    *   `<pose>`: Position and orientation of the sensor relative to its parent link.
    *   `<visualize>true</visualize>`: Makes the camera's view visible in Gazebo.
    *   `<update_rate>`: How often the sensor publishes data.
    *   `<camera>`: Configures camera properties like FOV, image resolution, and clipping planes.
    *   `<plugin name="camera_controller" filename="libgazebo_ros_camera.so">`: This is a crucial Gazebo-ROS plugin that bridges the simulated camera data to ROS 2 topics. It specifies the ROS 2 namespace and output topics.
*   `<link name="camera_frame"/>` and `<joint name="camera_joint" type="fixed">`: A new link and a fixed joint are added to represent the camera's coordinate frame in the TF2 tree, which `libgazebo_ros_camera.so` uses.

### 5.2.2 Updating the Launch File

Now, update `my_robot_controller/launch/spawn_arm_gazebo.launch.py` to use our new URDF with the camera:

```python
import os

from ament_index_python.packages import get_package_share_directory

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node


def generate_launch_description():
    # Get the URDF file path with camera
    urdf_file_name = 'two_link_arm_with_camera.urdf' # CHANGED HERE
    urdf_path = os.path.join(
        get_package_share_directory('my_robot_controller'),
        'urdf',
        urdf_file_name
    )

    # Robot State Publisher Node
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': open(urdf_path).read()}],
        output='screen'
    )

    # Gazebo Launch
    gazebo_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            os.path.join(get_package_share_directory('gazebo_ros'), 'launch', 'gazebo.launch.py')
        ]),
        launch_arguments={'verbose': 'false', 'paused': 'false'}.items()
    )

    # Spawn Entity Node (spawns your URDF into Gazebo)
    spawn_entity = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=['-entity', 'two_link_arm_with_camera', '-file', urdf_path],
        output='screen'
    )

    return LaunchDescription([
        gazebo_launch,
        robot_state_publisher_node,
        spawn_entity
    ])

```

Remember to build your package and source your workspace:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 5.1: Launching the Robot with a Virtual Camera**

1.  Launch the simulation:

    ```bash
    ros2 launch my_robot_controller spawn_arm_gazebo.launch.py
    ```

2.  You should see your two-link arm in Gazebo. If you navigate in the Gazebo GUI, you might see the camera's field of view or a visual representation of the camera attached to `link2`.

#### Diagram Placeholder: Robot Arm with Virtual Camera in Gazebo
_Placeholder for a screenshot or diagram showing the two-link arm model with a visible camera sensor attached to link2 within Gazebo._

### 5.2.3 Adding a Virtual LiDAR Sensor (Conceptual)

Adding a LiDAR sensor follows a similar pattern to a camera, but with different plugin definitions. You would typically use the `libgazebo_ros_ray_sensor.so` plugin.

**Conceptual URDF snippet for a LiDAR:**

```xml
  <gazebo reference="link2">
    <sensor name="laser_sensor" type="ray">
      <pose>0.0 0.0 0.15 0.0 0.0 0.0</pose> <!-- Relative to link2 -->
      <visualize>true</visualize>
      <update_rate>10.0</update_rate>
      <ray>
        <scan>
          <horizontal>
            <samples>640</samples>
            <resolution>1</resolution>
            <min_angle>-1.57</min_angle> <!-- -90 degrees -->
            <max_angle>1.57</max_angle>  <!-- +90 degrees -->
          </horizontal>
        </scan>
        <range>
          <min>0.1</min>
          <max>10.0</max>
          <resolution>0.01</resolution>
        </range>
      </ray>
      <plugin name="laser_controller" filename="libgazebo_ros_ray_sensor.so">
        <ros>
          <argument>~/out:=scan</argument>
          <namespace>laser_sensor</namespace>
        </ros>
        <output_type>sensor_msgs/LaserScan</output_type>
        <frame_name>laser_frame</frame_name>
      </plugin>
    </sensor>
  </gazebo>

  <link name="laser_frame"/>
  <joint name="laser_joint" type="fixed">
    <parent link="link2"/>
    <child link="laser_frame"/>
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
  </joint>
```

This would publish `sensor_msgs/LaserScan` messages on `/laser_sensor/scan`.

## 5.3 Retrieving Sensor Data via ROS 2 Topics

Once your sensors are integrated and Gazebo is running, the sensor data will be published on specific ROS 2 topics. You can inspect these topics and create ROS 2 subscriber nodes to process the data.

### 5.3.1 Inspecting Camera Topics

With `spawn_arm_gazebo.launch.py` running (using `two_link_arm_with_camera.urdf`):

1.  List active ROS 2 topics:

    ```bash
    ros2 topic list
    ```
    You should see topics like `/camera/image_raw` (for raw image data) and `/camera/camer-info` (for camera calibration information).

2.  Inspect the message type for the image topic:

    ```bash
    ros2 topic info /camera/image_raw
    ```
    This will typically show `sensor_msgs/msg/Image`.

3.  Echo the image topic (you'll see raw image data, which is not human-readable directly in the terminal):

    ```bash
    ros2 topic echo /camera/image_raw
    ```

### 5.3.2 Processing Camera Data (Image Subscriber)

To view and process camera data, you typically use libraries like OpenCV. ROS 2 provides `cv_bridge` to easily convert between `sensor_msgs/msg/Image` and OpenCV image formats.

First, install `cv_bridge` and `image_transport` (if you don't have it):

```bash
sudo apt install ros-jazzy-cv-bridge ros-jazzy-image-transport
```

Create a subscriber node `my_robot_controller/nodes/camera_subscriber.py`:

```python
# my_robot_controller/nodes/camera_subscriber.py

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import cv2

class ImageSubscriber(Node):

    def __init__(self):
        super().__init__('image_subscriber')
        self.subscription = self.create_subscription(
            Image,
            '/camera/image_raw',
            self.listener_callback,
            10)
        self.subscription # prevent unused variable warning
        self.br = CvBridge()
        self.get_logger().info("Image subscriber node started.")

    def listener_callback(self, data):
        self.get_logger().info('Receiving video frame')
        # Convert ROS Image message to OpenCV image
        current_frame = self.br.imgmsg_to_cv2(data)

        # Display image
        cv2.imshow("Camera Feed", current_frame)
        cv2.waitKey(1) # Refresh display every 1ms

def main(args=None):
    rclpy.init(args=args)
    image_subscriber = ImageSubscriber()
    rclpy.spin(image_subscriber)
    # Destroy the OpenCV windows when the node is shut down
    cv2.destroyAllWindows()
    image_subscriber.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

Update `setup.py`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            # ... other nodes ...
            'camera_subscriber = my_robot_controller.nodes.camera_subscriber:main',
        ],
    },
```

Build and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 5.2: Viewing Camera Feed in OpenCV**

1.  First, ensure Gazebo is running with your `two_link_arm_with_camera.urdf`:

    ```bash
    ros2 launch my_robot_controller spawn_arm_gazebo.launch.py
    ```

2.  In a separate terminal, run your image subscriber:

    ```bash
    ros2 run my_robot_controller camera_subscriber
    ```

3.  A new window should pop up, displaying the live camera feed from your simulated robot in Gazebo. You can move objects in Gazebo or move the robot (if controllable) to see the camera feed update.

#### Diagram Placeholder: ROS 2 Image Data Flow
_Placeholder for a diagram showing the Gazebo camera sensor publishing to `/camera/image_raw` topic, and a ROS 2 Python node subscribing to it, converting with `cv_bridge`, and displaying with OpenCV._

## 5.4 Processing and Interpreting Simulated Sensor Data

Once you receive sensor data, the next step is to process and interpret it to make meaningful decisions for your robot. This is the realm of robot perception.

### 5.4.1 Basic Image Processing (Grayscale Conversion)

Let's extend our `ImageSubscriber` to convert the received image to grayscale. This demonstrates a simple image processing step.

Modify `my_robot_controller/nodes/camera_subscriber.py`:

```python
# my_robot_controller/nodes/camera_subscriber.py (modified listener_callback)

...

    def listener_callback(self, data):
        self.get_logger().info('Receiving video frame')
        current_frame = self.br.imgmsg_to_cv2(data, "bgr8") # Ensure correct encoding for OpenCV

        # Convert to grayscale
        gray_frame = cv2.cvtColor(current_frame, cv2.COLOR_BGR2GRAY)

        # Display both original and grayscale
        cv2.imshow("Original Camera Feed", current_frame)
        cv2.imshow("Grayscale Camera Feed", gray_frame)
        cv2.waitKey(1)

...
```

Re-build and re-source your workspace, then repeat Exercise 5.2. You should now see two windows: one for the original RGB feed and one for the grayscale version.

### 5.4.2 Point Cloud Interpretation (Conceptual)

For LiDAR data (which typically comes as `sensor_msgs/msg/PointCloud2`), interpretation involves processing 3D points to identify objects, build maps, or detect obstacles. Libraries like PCL (Point Cloud Library) are commonly used for this, often integrated via ROS 2.

**Conceptual steps for point cloud processing:**
1.  Subscribe to `/laser_sensor/scan` (or your LiDAR topic).
2.  Convert `LaserScan` to `PointCloud2` (if needed) using `laser_geometry` or directly process `PointCloud2`.
3.  Use PCL functions (e.g., filtering, segmentation, clustering) to extract features.

#### Diagram Placeholder: Sensor Data Processing Pipeline
_Placeholder for a diagram illustrating a conceptual pipeline from raw sensor data (e.g., image, point cloud) through processing steps (e.g., grayscale, segmentation) to higher-level interpretation._

## 5.5 Visualizing Simulated Sensor Data in RViz

RViz is not just for robot models and TF2; it's also excellent for visualizing sensor data. This is crucial for debugging and understanding what your robot perceives.

### 5.5.1 Displaying Camera Images in RViz

1.  Ensure Gazebo is running with your camera-equipped robot and that `robot_state_publisher` is active (from `spawn_arm_gazebo.launch.py`).

2.  Open RViz in a separate terminal:

    ```bash
    rviz2
    ```

3.  In RViz, add a new `Display`. Select `Image` from the `rviz_default_plugins` list.
4.  Under the `Image` display properties, set the `Topic` to `/camera/image_raw`. You should see the live camera feed appear in RViz.

### 5.5.2 Displaying Laser Scan Data in RViz (Conceptual)

If you had a LiDAR sensor publishing `sensor_msgs/LaserScan` messages (e.g., on `/laser_sensor/scan`):

1.  In RViz, add a new `Display` and select `LaserScan`.
2.  Set the `Topic` to `/laser_sensor/scan`. You would then see the laser scans as points in the 3D environment.

## 5.6 Conclusion

This chapter has equipped you with the knowledge and practical steps to integrate and utilize virtual sensors in your ROS 2 Gazebo simulations. You've learned how to add a camera to your URDF, publish its data via ROS 2 topics, and retrieve and process that data using `rclpy` and OpenCV. You also gained a conceptual understanding of other sensors like LiDAR and their visualization in RViz.

Effective sensing is the foundation of any intelligent robot. With these skills, you can now enable your simulated robots to perceive their virtual surroundings, paving the way for more advanced behaviors. In Chapter 6, we will explore **Environment Building & Human-Robot Interaction (HRI)**, further enhancing the realism and interactivity of your simulations.

## References & Further Reading
*   [Gazebo Sensors Tutorial](http://classic.gazebosim.org/tutorials?tut=sensors_overview&cat=sensors)
*   [ROS 2 Camera Info](https://docs.ros.org/en/jazzy/Concepts/Basic/About-Quality-of-Service-Settings.html)
*   [ROS 2 Image Transport](https://ros.org/wiki/image_transport)

